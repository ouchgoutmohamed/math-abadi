import { describe, expect, it } from 'vitest';
import {
  buildQuizRound,
  describeQuizContent,
  parseQuizJson,
  readBestScore,
  saveBestScore,
  scoreToTwenty,
  formatNote,
  toPlainText,
  type QuizParseResult,
} from '@/src/lib/quiz';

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
