import { describe, expect, it } from 'vitest';
import {
  buildQuizRound,
  describeQuizContent,
  markQuestionsSeen,
  parseQuizJson,
  pickRoundIndexes,
  QUIZ_ROUND_SIZE,
  readSeenQuestions,
  type QuizData,
  readBestScore,
  saveBestScore,
  scoreToTwenty,
  formatNote,
  toPlainText,
  type QuizParseResult,
} from '@/src/lib/quiz';
import { buildQuizPrompt, QUIZ_PROMPT_TEMPLATE } from '@/src/lib/quizPrompt';

const errorsOf = (result: QuizParseResult) => (result.ok === false ? result.errors : []);

const validQuiz = {
  title: 'Arithmétique dans N',
  mode: 'revision',
  lesson: 'Arithmétique dans N',
  level: 'Tronc commun',
  questions: [
    { type: 'qcm4', question: 'PGCD de 12 et 18 ?', choices: ['6', '3', '12', '36'], explanation: '6 divise les deux.', topic: 'PGCD', difficulty: 1 },
    { type: 'qcm2', question: '$\\frac{1}{2} + \\frac{1}{2}$ ?', choices: ['1', '2'], topic: 'Fractions', difficulty: 2 },
    { type: 'vrai_faux', question: 'Tout nombre premier est impair.', answer: false, topic: 'Nombres premiers' },
  ],
};

describe('parseQuizJson', () => {
  it('accepts a valid game and keeps the right answer first', () => {
    const result = parseQuizJson(JSON.stringify(validQuiz));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.quiz.title).toBe('Arithmétique dans N');
    expect(result.quiz.questions).toHaveLength(3);
    expect(describeQuizContent(result.quiz)).toBe('3 questions (1 QCM à 4 choix, 1 QCM à 2 choix, 1 vrai/faux)');
  });

  it('locates JSON syntax errors by line and column', () => {
    const result = parseQuizJson('{\n  "title": "Test",\n  "mode": "revision"\n  "questions": []\n}');
    expect(result.ok).toBe(false);
    expect(errorsOf(result)[0]).toMatch(/ligne 4/);
  });

  it('reports precise errors for each question', () => {
    const result = parseQuizJson(
      JSON.stringify({
        title: 'Test',
        mode: 'quiz',
        questions: [
          { type: 'qcm4', question: 'Q1', choices: ['a', 'b', 'c'] },
          { type: 'vrai_faux', question: 'Q2', answer: 'true' },
          { type: 'qcm3', question: '' },
        ],
      })
    );
    expect(result.ok).toBe(false);
    expect(errorsOf(result)).toEqual(
      expect.arrayContaining([
        expect.stringContaining('« mode » doit valoir "revision" ou "exercices"'),
        expect.stringContaining('Question 1 (qcm4) : « choices » doit contenir exactement 4 réponses'),
        expect.stringContaining('Écris true ou false sans guillemets'),
        expect.stringContaining('Question 3 : « type » doit valoir'),
      ])
    );
  });

  it('detects LaTeX written with single backslashes', () => {
    // « \frac » non doublé devient un saut de page (\f) une fois le JSON lu.
    const broken = '{"title": "T", "mode": "exercices", "questions": [{"type": "qcm2", "question": "$\\frac{1}{2}$ ?", "choices": ["a", "b"]}]}';
    const result = parseQuizJson(broken);
    expect(result.ok).toBe(false);
    expect(errorsOf(result)[0]).toContain('double les barres obliques inverses');
  });

  it('refuses an empty text', () => {
    const result = parseQuizJson('   ');
    expect(result.ok).toBe(false);
  });

  it('accepts a block copied with its ```json fences and keeps only the JSON', () => {
    const json = JSON.stringify(validQuiz, null, 2);
    const result = parseQuizJson(`Jeu 1 :\n\`\`\`json\n${json}\n\`\`\`\n`);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.json).toBe(json);
    expect(result.quiz.questions).toHaveLength(3);
  });

  it('keeps line numbers right when fences surround a broken block', () => {
    const result = parseQuizJson('```json\n{\n  "title": "Test",\n  "mode": "revision"\n  "questions": []\n}\n```');
    expect(errorsOf(result)[0]).toMatch(/ligne 5/);
  });

  it('explains that the two games of the prompt go into two resources', () => {
    const revision = JSON.stringify({ ...validQuiz, title: 'Arithmétique dans N — Réviser le cours' }, null, 2);
    const exercices = JSON.stringify({ ...validQuiz, title: "Arithmétique dans N — S'exercer", mode: 'exercices' }, null, 2);
    const result = parseQuizJson(`\`\`\`json\n${revision}\n\`\`\`\n\n\`\`\`json\n${exercices}\n\`\`\``);
    expect(result.ok).toBe(false);
    expect(errorsOf(result)).toEqual([
      expect.stringContaining('Tu as collé 2 jeux à la fois (« Arithmétique dans N — Réviser le cours », « Arithmétique dans N — S\'exercer »)'),
    ]);
    expect(errorsOf(result)[0]).toContain('une autre ressource « Jeu QCM »');
  });

  it('does not mistake an extra closing brace for two games', () => {
    const result = parseQuizJson('{"title": "T", "mode": "revision", "questions": [{"type": "vrai_faux"}}, {"question": "Q", "answer": true}]}');
    expect(result.ok).toBe(false);
    expect(errorsOf(result)[0]).toContain("Le JSON n'est pas valide");
  });
});

describe('buildQuizPrompt', () => {
  it('fills the lesson, the level and the number of questions', () => {
    const prompt = buildQuizPrompt({ lesson: 'Arithmétique dans N', level: 'Tronc commun', count: 30 });
    expect(prompt).toContain('Leçon : Arithmétique dans N — Niveau : Tronc commun — 30 questions par jeu.');
    expect(prompt).toContain('{"title": "Arithmétique dans N — Réviser le cours", "mode": "revision", "lesson": "Arithmétique dans N", "level": "Tronc commun"');
    expect(prompt).not.toMatch(/\[LEÇON\]|\[NIVEAU\]|\[25 ou 30\]/);
  });

  it('keeps the placeholders when nothing is chosen, and the doubled backslashes', () => {
    expect(buildQuizPrompt()).toBe(QUIZ_PROMPT_TEMPLATE);
    expect(QUIZ_PROMPT_TEMPLATE).toContain('$\\\\frac{a}{b}$, $\\\\mathbb{N}$');
  });

  it('keeps a lesson title with $ or quotes safe inside the JSON line', () => {
    const prompt = buildQuizPrompt({ lesson: 'Le "produit scalaire" $u$' });
    expect(prompt).toContain('"lesson": "Le « produit scalaire » $u$"');
  });
});

describe('buildQuizRound', () => {
  it('keeps exactly one correct choice per question and Vrai/Faux for true-false', () => {
    const parsed = parseQuizJson(JSON.stringify(validQuiz));
    if (!parsed.ok) throw new Error('quiz invalide');
    const round = buildQuizRound(parsed.quiz);
    expect(round).toHaveLength(3);
    round.forEach((item) => {
      expect(item.choices.filter((choice) => choice.correct)).toHaveLength(1);
    });
    const trueFalse = round.find((item) => item.question.type === 'vrai_faux')!;
    expect(trueFalse.choices).toEqual([
      { text: 'Vrai', correct: false },
      { text: 'Faux', correct: true },
    ]);
    const qcm4 = round.find((item) => item.question.type === 'qcm4')!;
    expect(qcm4.choices.find((choice) => choice.correct)?.text).toBe('6');
  });

  it('shuffles questions and choices with the given random source', () => {
    const parsed = parseQuizJson(JSON.stringify(validQuiz));
    if (!parsed.ok) throw new Error('quiz invalide');
    const reversed = buildQuizRound(parsed.quiz, () => 0);
    expect(reversed.map((item) => item.index)).not.toEqual([0, 1, 2]);
  });
});

describe('pickRoundIndexes (banque de questions)', () => {
  const bank: QuizData = {
    title: 'Banque',
    mode: 'exercices',
    questions: Array.from({ length: 30 }, (_, index) =>
      index % 3 === 2
        ? { type: 'vrai_faux' as const, question: `Affirmation ${index}`, answer: index % 2 === 0, difficulty: (index % 3) + 1 }
        : { type: 'qcm2' as const, question: `Question ${index}`, choices: ['oui', 'non'], difficulty: (index % 3) + 1 }
    ),
  };

  it('draws 15 distinct questions from a bank of 30, with a mix of difficulties', () => {
    const picked = pickRoundIndexes(bank);
    expect(picked).toHaveLength(QUIZ_ROUND_SIZE);
    expect(new Set(picked).size).toBe(QUIZ_ROUND_SIZE);
    const difficulties = picked.map((index) => bank.questions[index].difficulty);
    [1, 2, 3].forEach((level) => expect(difficulties.filter((value) => value === level)).toHaveLength(5));
  });

  it('gives questions not yet seen first: two rounds in a row share nothing', () => {
    const first = buildQuizRound(bank);
    const seen = Object.fromEntries(first.map((item) => [item.question.question, 1]));
    const second = pickRoundIndexes(bank, seen);
    expect(second.filter((index) => first.some((item) => item.index === index))).toHaveLength(0);
  });

  it('keeps every question when the game has 15 questions or fewer', () => {
    const small = { ...bank, questions: bank.questions.slice(0, 12) };
    expect(buildQuizRound(small)).toHaveLength(12);
  });

  it('remembers the questions seen in the browser and forgets removed ones', () => {
    window.localStorage.clear();
    const round = buildQuizRound(bank);
    markQuestionsSeen('banque', bank, round, 5);
    const seen = readSeenQuestions('banque');
    expect(Object.keys(seen)).toHaveLength(QUIZ_ROUND_SIZE);
    markQuestionsSeen('banque', { ...bank, questions: [] }, [], 6);
    expect(readSeenQuestions('banque')).toEqual({});
  });

  it('announces the bank in the admin summary', () => {
    expect(describeQuizContent(bank)).toContain('15 tirées au hasard à chaque partie');
  });
});

describe('toPlainText', () => {
  it('turns LaTeX titles into readable plain text', () => {
    expect(toPlainText('Arithmétique dans $\\mathbb{N}$ – Révision')).toBe('Arithmétique dans N – Révision');
    expect(toPlainText('$\\dfrac{91}{7}$, $a \\leq b$ et $x \\times y$')).toBe('91/7, a ≤ b et x × y');
    expect(toPlainText('Les **limites**')).toBe('Les limites');
  });
});

describe('scores', () => {
  it('converts a score to a mark out of 20', () => {
    expect(scoreToTwenty(12, 15)).toBe(16);
    expect(scoreToTwenty(2, 3)).toBe(13.3);
    expect(formatNote(13.3)).toBe('13,3');
  });

  it('keeps the best score in localStorage', () => {
    expect(readBestScore('quiz-x')).toBeNull();
    expect(saveBestScore('quiz-x', 5, 10)).toEqual({ best: { score: 5, total: 10 }, isNewRecord: false });
    expect(saveBestScore('quiz-x', 3, 10)).toEqual({ best: { score: 5, total: 10 }, isNewRecord: false });
    expect(saveBestScore('quiz-x', 8, 10)).toEqual({ best: { score: 8, total: 10 }, isNewRecord: true });
    expect(readBestScore('quiz-x')).toEqual({ score: 8, total: 10 });
  });
});
