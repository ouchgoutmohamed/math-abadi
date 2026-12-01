/**
 * Prompt à donner à une IA (avec le cours et la série d'exercices) pour créer les deux jeux QCM d'une leçon.
 * L'IA répond par deux blocs JSON : chaque bloc se colle dans une ressource « Jeu QCM » à part,
 * car le site gère un jeu par ressource. Le format est celui que lit parseQuizJson (src/lib/quiz.ts).
 */

// Chaque jeu est une banque : le site en tire 15 questions par partie (QUIZ_ROUND_SIZE dans quiz.ts).
export const QUIZ_PROMPT_COUNTS = [30, 25] as const;
export type QuizPromptCount = (typeof QUIZ_PROMPT_COUNTS)[number];

// String.raw garde les antislashs tels quels : « $\\frac{a}{b}$ » reste écrit avec deux antislashs.
export const QUIZ_PROMPT_TEMPLATE = String.raw`Tu es professeur de mathématiques au Maroc (programme officiel, BIOF). À partir du cours et de la série d'exercices joints, crée les deux jeux QCM de cette leçon pour mon site abdellahabadi.com.
Leçon : [LEÇON] — Niveau : [NIVEAU] — [25 ou 30] questions par jeu.
Chaque jeu est une banque : à chaque partie, le site tire 15 questions au hasard, d'abord parmi celles que l'élève n'a pas encore vues. Chaque question doit donc se comprendre seule (aucun renvoi à une autre question) et ne pas ressembler à une autre du même jeu.

Jeu 1 « Réviser le cours »
- Questions sur le cours seulement : définitions, propriétés, théorèmes et leurs conditions, méthodes, notations, contre-exemples. Pas de long calcul : 30 secondes par question au plus.
- Suis l'ordre du cours et couvre toutes ses parties.
- Environ 2/3 de « qcm4 » et 1/3 de « vrai_faux », avec à peu près autant d'affirmations vraies que fausses.
- Pièges : les confusions fréquentes des élèves (condition oubliée, réciproque fausse, inégalité stricte ou large, cas particulier).
- explanation : 1 à 3 phrases qui justifient la réponse et disent pourquoi le piège est faux.

Jeu 2 « S'exercer »
- Exercices courts d'application : calculer, simplifier, résoudre, choisir la bonne méthode, repérer une erreur. 1 à 3 minutes par question, avec un brouillon.
- Inspirés de la série, avec d'autres nombres, sans reprendre les questions du jeu 1. Difficulté progressive : 1/3 facile, 1/3 moyen, 1/3 exigeant.
- Formats : pour 30 questions, 14 « qcm4 », 8 « qcm2 », 8 « vrai_faux » ; pour 25 questions, 12, 6 et 7.
- Pièges : chaque mauvais choix est le résultat d'une vraie erreur d'élève (signe, priorité, cas oublié, mauvaise formule). En qcm2, deux résultats ou deux méthodes proches.
- explanation : la solution courte (2 à 4 lignes) et l'erreur qui mène au piège principal.

Règles communes
- Une seule bonne réponse, sans ambiguïté : vérifie chaque réponse et refais chaque calcul.
- Choix de même forme et de même longueur ; jamais « toutes les réponses » ni « aucune ».
- topic : la notion travaillée. difficulty : 1 facile, 2 moyen, 3 exigeant.
- Français simple, notations du cours.

Réponds uniquement par deux blocs de code JSON valides, sans autre texte : le jeu 1, puis le jeu 2.
Jeu 1 : {"title": "[LEÇON] — Réviser le cours", "mode": "revision", "lesson": "[LEÇON]", "level": "[NIVEAU]", "questions": [...]}
Jeu 2 : {"title": "[LEÇON] — S'exercer", "mode": "exercices", "lesson": "[LEÇON]", "level": "[NIVEAU]", "questions": [...]}
Chaque question a l'une de ces formes :
{"type": "qcm4", "question": "...", "choices": ["bonne réponse","piège 1","piège 2","piège 3"], "explanation": "...", "topic": "...", "difficulty": 1}
{"type": "qcm2", "question": "...", "choices": ["bonne réponse","piège"], "explanation": "...", "topic": "...", "difficulty": 2}
{"type": "vrai_faux", "question": "affirmation", "answer": true, "explanation": "...", "topic": "...", "difficulty": 1}
Dans qcm4 et qcm2, le premier choix est toujours la bonne réponse (le site mélange l'ordre). LaTeX entre $...$, avec chaque antislash doublé dans le JSON : $\\frac{a}{b}$, $\\mathbb{N}$.`;

/** Dans le JSON, un guillemet droit fermerait le texte : on le remplace par des guillemets français. */
function forPrompt(value: string | undefined) {
  return (value || '').replace(/"([^"]*)"/g, '« $1 »').replace(/"/g, '').trim();
}

/**
 * Prompt prêt à copier. Les valeurs absentes gardent leur marque ([LEÇON], [NIVEAU], [25 ou 30])
 * pour être complétées à la main.
 */
export function buildQuizPrompt(options: { lesson?: string; level?: string; count?: QuizPromptCount } = {}) {
  const lesson = forPrompt(options.lesson);
  const level = forPrompt(options.level);

  // Remplacement par fonction : un « $ » du titre (LaTeX) ne doit pas être lu comme un motif spécial.
  return QUIZ_PROMPT_TEMPLATE.replaceAll('[LEÇON]', () => lesson || '[LEÇON]')
    .replaceAll('[NIVEAU]', () => level || '[NIVEAU]')
    .replace('[25 ou 30]', () => (options.count ? String(options.count) : '[25 ou 30]'));
}
