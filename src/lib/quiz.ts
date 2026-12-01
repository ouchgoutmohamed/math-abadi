/**
 * Jeux QCM : format JSON, vérification, mélange des questions et meilleur score.
 *
 * Format attendu :
 * {"title": "...", "mode": "revision" | "exercices", "lesson": "...", "level": "...",
 *  "questions": [
 *    {"type": "qcm4", "question": "...", "choices": ["bonne réponse", "piège 1", "piège 2", "piège 3"], ...},
 *    {"type": "qcm2", "question": "...", "choices": ["bonne réponse", "piège"], ...},
 *    {"type": "vrai_faux", "question": "affirmation", "answer": true, ...}]}
 * Le premier choix est toujours la bonne réponse : l'ordre est mélangé à l'affichage.
 * Au-delà de QUIZ_ROUND_SIZE questions, le jeu est une banque : chaque partie en tire 15, d'abord parmi celles
 * que l'élève n'a pas encore vues (mémorisées dans le navigateur).
 * Un seul jeu par ressource. Les balises ```json et le texte autour du bloc sont ignorés ;
 * deux jeux collés ensemble donnent un message clair. Le prompt qui produit ce format est dans quizPrompt.ts.
 */

export type QuizMode = 'revision' | 'exercices';
export type QuizQuestionType = 'qcm4' | 'qcm2' | 'vrai_faux';

interface QuizQuestionBase {
  question: string;
  explanation?: string;
  topic?: string;
  difficulty?: number;
}

export interface QuizChoiceQuestion extends QuizQuestionBase {
  type: 'qcm4' | 'qcm2';
  /** Le premier choix est la bonne réponse. */
  choices: string[];
}

export interface QuizTrueFalseQuestion extends QuizQuestionBase {
  type: 'vrai_faux';
  answer: boolean;
}

export type QuizQuestion = QuizChoiceQuestion | QuizTrueFalseQuestion;

export interface QuizData {
  title: string;
  mode: QuizMode;
  lesson?: string;
  level?: string;
  questions: QuizQuestion[];
}

/** En cas de succès, « json » est le texte JSON du jeu seul, sans balises ``` ni texte autour : c'est lui qu'on enregistre. */
export type QuizParseResult = { ok: true; quiz: QuizData; json: string } | { ok: false; errors: string[] };

export const QUIZ_MODE_LABELS: Record<QuizMode, string> = {
  revision: 'Réviser le cours',
  exercices: "S'exercer",
};

export const MAX_QUIZ_QUESTIONS = 200;
const MAX_REPORTED_ERRORS = 6;
const CHOICE_COUNTS: Record<QuizChoiceQuestion['type'], number> = { qcm4: 4, qcm2: 2 };

function describeValue(value: unknown) {
  if (value === undefined) return 'absent';
  if (value === null) return 'null';
  if (typeof value === 'string') return `"${value.length > 40 ? `${value.slice(0, 40)}…` : value}"`;
  if (Array.isArray(value)) return `une liste de ${value.length} élément(s)`;
  if (typeof value === 'object') return 'un objet';
  return String(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Position (ligne, colonne) d'une erreur de syntaxe JSON, à partir du message du navigateur. */
function locateJsonError(text: string, message: string) {
  const lineColumn = message.match(/line (\d+) column (\d+)/i);
  if (lineColumn) {
    return { line: Number(lineColumn[1]), column: Number(lineColumn[2]) };
  }

  const position = message.match(/position (\d+)/i);
  if (!position) {
    return null;
  }

  const before = text.slice(0, Number(position[1]));
  const lines = before.split('\n');
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

function syntaxErrorMessage(text: string, error: unknown) {
  const raw = error instanceof Error ? error.message : String(error);
  const location = locateJsonError(text, raw);
  const detail = raw.replace(/^JSON\.parse:\s*/i, '').replace(/\s*\(line \d+ column \d+\)\s*$/i, '');
  const where = location ? ` à la ligne ${location.line}, colonne ${location.column}` : '';
  return `Le JSON n'est pas valide${where} (${detail}). Vérifie les virgules, les guillemets droits " " et les accolades. Dans le LaTeX, chaque barre oblique inverse doit être doublée : \\\\frac, \\\\sqrt…`;
}

/**
 * Les IA rendent le JSON dans un bloc de code : on efface les lignes ```json et ```.
 * Elles deviennent des lignes vides pour que les numéros de ligne des erreurs restent justes.
 */
function blankCodeFences(text: string) {
  return text.replace(/^[ \t]*```[a-zA-Z]*[ \t]*$/gm, '');
}

/** Objets { ... } de premier niveau du texte, dans l'ordre (les accolades dans les chaînes sont ignorées). */
function topLevelObjects(text: string) {
  const objects: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
    } else if (char === '"') {
      inString = depth > 0;
    } else if (char === '{') {
      if (depth === 0) start = i;
      depth += 1;
    } else if (char === '}' && depth > 0) {
      depth -= 1;
      if (depth === 0) objects.push(text.slice(start, i + 1));
    }
  }

  return objects;
}

function tryParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Morceaux de LaTeX en ligne ($...$), hors formules centrées ($$...$$). */
function inlineMathSegments(text: string) {
  const segments: string[] = [];
  let i = 0;
  while (i < text.length) {
    if (text.startsWith('$$', i)) {
      const end = text.indexOf('$$', i + 2);
      if (end === -1) break;
      i = end + 2;
    } else if (text[i] === '$') {
      const end = text.indexOf('$', i + 1);
      if (end === -1) break;
      segments.push(text.slice(i + 1, end));
      i = end + 1;
    } else {
      i += 1;
    }
  }
  return segments;
}

const BROKEN_ESCAPES: Array<{ char: string; shown: string; examples: string }> = [
  { char: '\u0008', shown: '\\b', examples: '\\\\beta, \\\\binom' },
  { char: '\u000c', shown: '\\f', examples: '\\\\frac' },
  { char: '\t', shown: '\\t', examples: '\\\\times, \\\\text, \\\\theta' },
  { char: '\r', shown: '\\r', examples: '\\\\right, \\\\rho' },
];

/**
 * Dans un JSON, « \frac » écrit avec une seule barre oblique inverse devient un caractère
 * invisible (\f = saut de page) au lieu de LaTeX. On le détecte pour l'expliquer clairement.
 */
function checkLatexEscapes(text: string, where: string, errors: string[]) {
  for (const escape of BROKEN_ESCAPES) {
    if (text.includes(escape.char)) {
      errors.push(
        `${where} : « ${escape.shown} » a été lu comme un caractère spécial et non comme du LaTeX. Dans le JSON, double les barres obliques inverses : ${escape.examples}.`
      );
      return;
    }
  }

  if (inlineMathSegments(text).some((segment) => segment.includes('\n'))) {
    errors.push(
      `${where} : un « \\n » coupe une formule $...$ (par exemple \\neq ou \\notin écrits avec une seule barre oblique inverse). Dans le JSON, écris \\\\neq, \\\\notin…`
    );
  }
}

function validateQuestion(value: unknown, index: number, errors: string[]): QuizQuestion | null {
  const label = `Question ${index + 1}`;

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    errors.push(`${label} : chaque question doit être un objet { ... } (reçu : ${describeValue(value)}).`);
    return null;
  }

  const item = value as Record<string, unknown>;
  const type = item.type;
  const startCount = errors.length;

  if (type !== 'qcm4' && type !== 'qcm2' && type !== 'vrai_faux') {
    errors.push(`${label} : « type » doit valoir "qcm4", "qcm2" ou "vrai_faux" (reçu : ${describeValue(type)}).`);
  }

  if (!isNonEmptyString(item.question)) {
    errors.push(`${label} : « question » est obligatoire et doit être un texte non vide.`);
  }

  for (const field of ['explanation', 'topic'] as const) {
    if (item[field] !== undefined && typeof item[field] !== 'string') {
      errors.push(`${label} : « ${field} » doit être un texte entre guillemets (reçu : ${describeValue(item[field])}).`);
    }
  }

  if (
    item.difficulty !== undefined &&
    (typeof item.difficulty !== 'number' || !Number.isFinite(item.difficulty) || item.difficulty < 1 || item.difficulty > 5)
  ) {
    errors.push(`${label} : « difficulty » doit être un nombre entre 1 et 5 (reçu : ${describeValue(item.difficulty)}).`);
  }

  if (type === 'qcm4' || type === 'qcm2') {
    const expected = CHOICE_COUNTS[type];
    if (!Array.isArray(item.choices)) {
      errors.push(`${label} (${type}) : « choices » doit être une liste de ${expected} réponses (reçu : ${describeValue(item.choices)}).`);
    } else if (item.choices.length !== expected) {
      errors.push(
        `${label} (${type}) : « choices » doit contenir exactement ${expected} réponses, la bonne en premier (reçu : ${item.choices.length}).`
      );
    } else {
      item.choices.forEach((choice, choiceIndex) => {
        if (!isNonEmptyString(choice)) {
          errors.push(`${label} : le choix n°${choiceIndex + 1} doit être un texte non vide (reçu : ${describeValue(choice)}).`);
        }
      });
      const normalized = item.choices.filter(isNonEmptyString).map((choice) => choice.trim());
      const duplicate = normalized.find((choice, position) => normalized.indexOf(choice) !== position);
      if (duplicate) {
        errors.push(`${label} : deux choix sont identiques (« ${duplicate} »).`);
      }
    }

    if (item.answer !== undefined) {
      errors.push(`${label} (${type}) : « answer » ne sert qu'aux questions vrai_faux ; ici, la bonne réponse est le premier choix.`);
    }
  }

  if (type === 'vrai_faux') {
    if (typeof item.answer !== 'boolean') {
      const hint =
        item.answer === 'true' || item.answer === 'false' ? ' Écris true ou false sans guillemets.' : '';
      errors.push(`${label} (vrai_faux) : « answer » doit valoir true ou false (reçu : ${describeValue(item.answer)}).${hint}`);
    }
    if (item.choices !== undefined) {
      errors.push(`${label} (vrai_faux) : retire « choices » ; les boutons Vrai / Faux sont ajoutés automatiquement.`);
    }
  }

  if (errors.length === startCount) {
    checkLatexEscapes(item.question as string, `${label} (question)`, errors);
    if (typeof item.explanation === 'string') checkLatexEscapes(item.explanation, `${label} (explication)`, errors);
    if (Array.isArray(item.choices)) {
      (item.choices as string[]).forEach((choice, choiceIndex) =>
        checkLatexEscapes(choice, `${label} (choix n°${choiceIndex + 1})`, errors)
      );
    }
  }

  if (errors.length > startCount) {
    return null;
  }

  const base = {
    question: (item.question as string).trim(),
    ...(isNonEmptyString(item.explanation) ? { explanation: item.explanation.trim() } : {}),
    ...(isNonEmptyString(item.topic) ? { topic: item.topic.trim() } : {}),
    ...(typeof item.difficulty === 'number' ? { difficulty: item.difficulty } : {}),
  };

  if (type === 'vrai_faux') {
    return { type, ...base, answer: item.answer as boolean };
  }

  return { type: type as QuizChoiceQuestion['type'], ...base, choices: (item.choices as string[]).map((choice) => choice.trim()) };
}

/** Lit et vérifie le JSON d'un jeu. Renvoie des messages d'erreur précis, en français. */
export function parseQuizJson(text: string | null | undefined): QuizParseResult {
  // Pas de trim avant la lecture : les lignes et colonnes des erreurs restent celles de la zone de texte.
  const source = blankCodeFences(text || '');
  if (!source.trim()) {
    return { ok: false, errors: ['Colle les données du jeu (JSON) dans la zone prévue.'] };
  }

  let data: unknown;
  let json = source.trim();
  try {
    data = JSON.parse(source);
  } catch (error) {
    const blocks = topLevelObjects(source);
    const games = blocks
      .map(tryParse)
      .filter((value): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value))
      .filter((value) => 'questions' in value || 'mode' in value);

    // Le prompt donne deux blocs (Réviser le cours, puis S'exercer) : un seul par ressource.
    if (games.length >= 2) {
      const titles = games.map((game) => (isNonEmptyString(game.title) ? `« ${game.title.trim()} »` : '')).filter(Boolean);
      return {
        ok: false,
        errors: [
          `Tu as collé ${games.length} jeux à la fois${titles.length ? ` (${titles.join(', ')})` : ''}. Le site gère un jeu par ressource : garde ici un seul bloc { ... }, puis crée une autre ressource « Jeu QCM » pour l'autre jeu.`,
        ],
      };
    }

    // Un seul bloc entouré de texte (« Jeu 1 : », « json »…) : on garde le bloc.
    const single = blocks.length === 1 ? tryParse(blocks[0]) : undefined;
    if (single === undefined) {
      return { ok: false, errors: [syntaxErrorMessage(source, error)] };
    }
    data = single;
    json = blocks[0];
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return {
      ok: false,
      errors: ['Le JSON doit être un objet { ... } contenant au moins « title », « mode » et « questions ».'],
    };
  }

  const root = data as Record<string, unknown>;
  const errors: string[] = [];

  if (!isNonEmptyString(root.title)) {
    errors.push('« title » est obligatoire : le titre du jeu, entre guillemets.');
  } else {
    checkLatexEscapes(root.title, '« title »', errors);
  }

  if (root.mode !== 'revision' && root.mode !== 'exercices') {
    errors.push(`« mode » doit valoir "revision" ou "exercices" (reçu : ${describeValue(root.mode)}).`);
  }

  for (const field of ['lesson', 'level'] as const) {
    if (root[field] !== undefined && typeof root[field] !== 'string') {
      errors.push(`« ${field} » doit être un texte entre guillemets (reçu : ${describeValue(root[field])}).`);
    }
  }

  const questions: QuizQuestion[] = [];
  if (!Array.isArray(root.questions)) {
    errors.push(`« questions » doit être une liste [ ... ] de questions (reçu : ${describeValue(root.questions)}).`);
  } else if (root.questions.length === 0) {
    errors.push('« questions » est vide : ajoute au moins une question.');
  } else if (root.questions.length > MAX_QUIZ_QUESTIONS) {
    errors.push(`Un jeu peut contenir au plus ${MAX_QUIZ_QUESTIONS} questions (reçu : ${root.questions.length}).`);
  } else {
    root.questions.forEach((item, index) => {
      const question = validateQuestion(item, index, errors);
      if (question) {
        questions.push(question);
      }
    });
  }

  if (errors.length > 0) {
    const shown = errors.slice(0, MAX_REPORTED_ERRORS);
    if (errors.length > shown.length) {
      shown.push(`… et ${errors.length - shown.length} autre(s) erreur(s).`);
    }
    return { ok: false, errors: shown };
  }

  return {
    ok: true,
    quiz: {
      title: (root.title as string).trim(),
      mode: root.mode as QuizMode,
      ...(isNonEmptyString(root.lesson) ? { lesson: root.lesson.trim() } : {}),
      ...(isNonEmptyString(root.level) ? { level: root.level.trim() } : {}),
      questions,
    },
    json,
  };
}

/** Résumé d'un jeu pour l'aperçu de l'admin : « 15 questions (10 QCM à 4 choix, 5 vrai/faux) ». */
export function describeQuizContent(quiz: QuizData) {
  const counts = { qcm4: 0, qcm2: 0, vrai_faux: 0 };
  quiz.questions.forEach((question) => {
    counts[question.type] += 1;
  });

  const parts = [
    counts.qcm4 ? `${counts.qcm4} QCM à 4 choix` : '',
    counts.qcm2 ? `${counts.qcm2} QCM à 2 choix` : '',
    counts.vrai_faux ? `${counts.vrai_faux} vrai/faux` : '',
  ].filter(Boolean);

  const bank = quiz.questions.length > QUIZ_ROUND_SIZE ? `, ${QUIZ_ROUND_SIZE} tirées au hasard à chaque partie` : '';
  return `${quiz.questions.length} question${quiz.questions.length > 1 ? 's' : ''} (${parts.join(', ')})${bank}`;
}

// ---------------------------------------------------------------------------
// Partie : questions et choix mélangés à chaque fois.

export interface QuizRoundChoice {
  text: string;
  correct: boolean;
}

export interface QuizRoundQuestion {
  /** Position de la question dans le JSON. */
  index: number;
  question: QuizQuestion;
  choices: QuizRoundChoice[];
}

export function shuffle<T>(items: T[], random: () => number = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Nombre de questions d'une partie : un jeu plus long sert de banque où l'on tire ces questions. */
export const QUIZ_ROUND_SIZE = 15;

/** Questions déjà vues : texte de la question → moment de la dernière partie où elle est sortie. */
export type QuizSeenMap = Record<string, number>;

export function getRoundSize(quiz: QuizData) {
  return Math.min(quiz.questions.length, QUIZ_ROUND_SIZE);
}

/**
 * Choisit les questions d'une partie. Si la banque dépasse QUIZ_ROUND_SIZE, on prend d'abord les questions
 * jamais vues, puis les plus anciennes, en gardant à peu près la part de chaque difficulté et de chaque type
 * de la banque. Renvoie les positions des questions dans le JSON.
 */
export function pickRoundIndexes(quiz: QuizData, seen: QuizSeenMap = {}, random: () => number = Math.random) {
  const all = quiz.questions.map((_, index) => index);
  const size = getRoundSize(quiz);
  if (size === all.length) return all;

  // Ordre de priorité : jamais vue d'abord, puis la plus anciennement vue ; le hasard départage.
  const priority = shuffle(all, random).sort(
    (a, b) => (seen[quiz.questions[a].question] ?? -1) - (seen[quiz.questions[b].question] ?? -1)
  );

  // Quotas proportionnels à la banque, pour la difficulté et pour le type.
  const quotas = (keyOf: (index: number) => string) => {
    const counts = new Map<string, number>();
    all.forEach((index) => counts.set(keyOf(index), (counts.get(keyOf(index)) || 0) + 1));
    const result = new Map<string, number>();
    counts.forEach((count, key) => result.set(key, Math.ceil((count * size) / all.length)));
    return result;
  };
  const difficultyOf = (index: number) => String(quiz.questions[index].difficulty ?? '');
  const typeOf = (index: number) => quiz.questions[index].type;
  const byDifficulty = quotas(difficultyOf);
  const byType = quotas(typeOf);

  const picked: number[] = [];
  for (const index of priority) {
    if (picked.length === size) break;
    const difficultyLeft = byDifficulty.get(difficultyOf(index)) || 0;
    const typeLeft = byType.get(typeOf(index)) || 0;
    if (difficultyLeft > 0 && typeLeft > 0) {
      picked.push(index);
      byDifficulty.set(difficultyOf(index), difficultyLeft - 1);
      byType.set(typeOf(index), typeLeft - 1);
    }
  }
  // Les quotas peuvent bloquer quelques places : on complète dans l'ordre de priorité.
  for (const index of priority) {
    if (picked.length === size) break;
    if (!picked.includes(index)) picked.push(index);
  }
  return picked;
}

export function buildQuizRound(
  quiz: QuizData,
  random: () => number = Math.random,
  seen: QuizSeenMap = {}
): QuizRoundQuestion[] {
  const ordered = pickRoundIndexes(quiz, seen, random).map((index) => ({ question: quiz.questions[index], index }));

  return shuffle(ordered, random).map(({ question, index }) => {
    if (question.type === 'vrai_faux') {
      return {
        index,
        question,
        choices: [
          { text: 'Vrai', correct: question.answer === true },
          { text: 'Faux', correct: question.answer === false },
        ],
      };
    }

    return {
      index,
      question,
      choices: shuffle(
        question.choices.map((text, position) => ({ text, correct: position === 0 })),
        random
      ),
    };
  });
}

/** Note sur 20, arrondie au dixième. */
export function scoreToTwenty(score: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((score / total) * 200) / 10;
}

export function formatNote(note: number) {
  return note.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
}

export function getEncouragement(note: number) {
  if (note >= 20) return 'Parfait ! Tu maîtrises cette leçon sur le bout des doigts.';
  if (note >= 16) return 'Excellent travail ! Tu maîtrises très bien la leçon.';
  if (note >= 12) return 'Très bien ! Encore un petit effort sur les notions à revoir.';
  if (note >= 10) return 'C’est la moyenne : revois les notions ci-dessous, puis rejoue.';
  return 'Courage ! Relis le cours, puis rejoue : tu vas progresser.';
}

// ---------------------------------------------------------------------------
// Meilleur score, gardé dans le navigateur (localStorage).

export interface QuizBestScore {
  score: number;
  total: number;
}

const bestScoreKey = (quizId: string) => `abadi-maths:quiz-best:${quizId}`;

export function readBestScore(quizId: string): QuizBestScore | null {
  try {
    const raw = window.localStorage.getItem(bestScoreKey(quizId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuizBestScore>;
    if (typeof parsed.score !== 'number' || typeof parsed.total !== 'number' || parsed.total <= 0) {
      return null;
    }
    return { score: parsed.score, total: parsed.total };
  } catch {
    return null;
  }
}

/** Enregistre le score s'il bat le précédent. Renvoie le meilleur score et s'il s'agit d'un nouveau record. */
export function saveBestScore(quizId: string, score: number, total: number) {
  const previous = readBestScore(quizId);
  const isNewRecord = !previous || score / total > previous.score / previous.total;

  if (isNewRecord) {
    try {
      window.localStorage.setItem(bestScoreKey(quizId), JSON.stringify({ score, total, date: new Date().toISOString() }));
    } catch {
      // Stockage indisponible (navigation privée…) : le jeu reste utilisable.
    }
  }

  return { best: isNewRecord ? { score, total } : previous!, isNewRecord: isNewRecord && Boolean(previous) };
}

// ---------------------------------------------------------------------------
// Questions déjà vues, gardées dans le navigateur : la partie suivante tire d'abord les autres.

const seenKey = (quizId: string) => `abadi-maths:quiz-seen:${quizId}`;

export function readSeenQuestions(quizId: string): QuizSeenMap {
  try {
    const raw = window.localStorage.getItem(seenKey(quizId));
    const parsed = raw ? (JSON.parse(raw) as unknown) : null;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as QuizSeenMap) : {};
  } catch {
    return {};
  }
}

/** Note les questions d'une partie comme vues. Les questions retirées du jeu sont oubliées. */
export function markQuestionsSeen(quizId: string, quiz: QuizData, round: QuizRoundQuestion[], now = Date.now()) {
  const previous = readSeenQuestions(quizId);
  const kept: QuizSeenMap = {};
  quiz.questions.forEach(({ question }) => {
    if (typeof previous[question] === 'number') kept[question] = previous[question];
  });
  round.forEach(({ question }) => {
    kept[question.question] = now;
  });
  try {
    window.localStorage.setItem(seenKey(quizId), JSON.stringify(kept));
  } catch {
    // Stockage indisponible : les parties restent tirées au hasard.
  }
}

/** Texte sans LaTeX ni Markdown, pour les titres d'onglet, le SEO et les libellés : « Arithmétique dans N ». */
export function toPlainText(text: string) {
  return text
    .replace(/\$\$?([^$]+)\$\$?/g, (_match, math: string) =>
      math
        .replace(/\\(?:mathbb|mathrm|mathbf|mathit|text|textbf|operatorname)\s*\{([^}]*)\}/g, '$1')
        .replace(/\\d?frac\s*\{([^}]*)\}\s*\{([^}]*)\}/g, '$1/$2')
        .replace(/\\times/g, '×')
        .replace(/\\leq?(?![a-zA-Z])/g, '≤')
        .replace(/\\geq?(?![a-zA-Z])/g, '≥')
        .replace(/\\neq/g, '≠')
        .replace(/\\[,;:! ]/g, ' ')
        .replace(/\\[a-zA-Z]+/g, '')
        .replace(/[{}]/g, '')
    )
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
