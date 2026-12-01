import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, ListChecks, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { MathText } from './MathText';
import { cn } from '../lib/utils';
import {
  buildQuizRound,
  formatNote,
  getEncouragement,
  markQuestionsSeen,
  readSeenQuestions,
  saveBestScore,
  scoreToTwenty,
  type QuizBestScore,
  type QuizData,
  type QuizRoundQuestion,
} from '../lib/quiz';

interface AnswerRecord {
  item: QuizRoundQuestion;
  chosenIndex: number;
  correct: boolean;
}

interface QuizGameProps {
  /** Sert à garder le meilleur score dans le navigateur. */
  quizId: string;
  quiz: QuizData;
  /** Appelé une fois par partie terminée (statistiques). */
  onComplete?: (score: number, total: number) => void;
  /** Lien de retour vers la leçon, affiché sous le résultat. */
  backLink?: React.ReactNode;
  /** Générateur aléatoire (tests). */
  random?: () => number;
}

const LETTERS = ['A', 'B', 'C', 'D'];

function correctChoiceText(item: QuizRoundQuestion) {
  return item.choices.find((choice) => choice.correct)?.text || '';
}

export function QuizGame({ quizId, quiz, onComplete, backLink, random }: QuizGameProps) {
  const [round, setRound] = useState(() => buildQuizRound(quiz, random, readSeenQuestions(quizId)));
  const [position, setPosition] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [result, setResult] = useState<{ best: QuizBestScore; isNewRecord: boolean } | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [focusTick, setFocusTick] = useState(0);
  const questionRef = useRef<HTMLDivElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  const total = round.length;
  const finished = result !== null;
  const current = round[Math.min(position, total - 1)];
  const answered = chosen !== null;
  const score = answers.filter((answer) => answer.correct).length;
  const lastAnswer = answers[answers.length - 1];
  const isTrueFalse = current.question.type === 'vrai_faux';

  // Les questions de la partie sont notées comme vues : la partie suivante tirera d'abord les autres.
  useEffect(() => {
    markQuestionsSeen(quizId, quiz, round);
  }, [quizId, quiz, round]);

  useEffect(() => {
    if (answered) nextButtonRef.current?.focus();
  }, [answered]);

  useEffect(() => {
    if (focusTick > 0) (finished ? resultRef.current : questionRef.current)?.focus();
  }, [focusTick, finished]);

  const mistakes = useMemo(() => answers.filter((answer) => !answer.correct), [answers]);
  const topicsToReview = useMemo(
    () => [...new Set(mistakes.map((answer) => answer.item.question.topic).filter((topic): topic is string => Boolean(topic)))],
    [mistakes]
  );

  const choose = (index: number) => {
    if (answered || finished) return;
    setChosen(index);
    setAnswers((previous) => [...previous, { item: current, chosenIndex: index, correct: current.choices[index].correct }]);
  };

  const next = () => {
    if (position + 1 < total) {
      setPosition(position + 1);
      setChosen(null);
      setFocusTick((tick) => tick + 1);
      return;
    }

    const finalScore = answers.filter((answer) => answer.correct).length;
    setResult(saveBestScore(quizId, finalScore, total));
    setFocusTick((tick) => tick + 1);
    onComplete?.(finalScore, total);
  };

  const replay = () => {
    setRound(buildQuizRound(quiz, random, readSeenQuestions(quizId)));
    setPosition(0);
    setChosen(null);
    setAnswers([]);
    setResult(null);
    setShowReview(false);
    setFocusTick((tick) => tick + 1);
  };

  if (finished && result) {
    const note = scoreToTwenty(score, total);
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-surface rounded-[32px] border border-border p-6 md:p-10 text-center shadow-sm space-y-4">
          <Trophy className="w-12 h-12 mx-auto text-accent" />
          <h2 ref={resultRef} tabIndex={-1} className="text-2xl font-bold text-text-primary outline-none">
            Résultat
          </h2>
          <p className="text-6xl font-bold text-text-primary" aria-label={`Score : ${score} sur ${total}`}>
            {score}/{total}
          </p>
          <p className="text-xl font-bold text-primary">Note : {formatNote(note)}/20</p>
          {result.isNewRecord ? (
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-4 py-1.5 text-sm font-bold text-accent">
              <Trophy className="w-4 h-4" /> Nouveau record !
            </p>
          ) : (
            <p className="text-sm text-text-secondary">
              Meilleur score : {result.best.score}/{result.best.total}
            </p>
          )}
          <p className="text-lg text-text-secondary">{getEncouragement(note)}</p>
        </div>

        {topicsToReview.length > 0 ? (
          <div className="bg-warning-soft border border-warning/30 rounded-3xl p-5 md:p-6 space-y-3">
            <h3 className="text-lg font-bold text-text-primary">Notions à revoir</h3>
            <ul className="flex flex-wrap gap-2">
              {topicsToReview.map((topic) => (
                <li key={topic} className="rounded-full bg-surface px-3 py-1.5 text-sm font-bold text-text-primary border border-border">
                  {topic}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-2">
          {mistakes.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowReview((value) => !value)}
              aria-expanded={showReview}
              className="min-h-[56px] px-6 py-3 rounded-2xl border-2 border-primary text-primary font-bold text-base inline-flex items-center justify-center gap-2 hover:bg-primary-soft transition-all"
            >
              <ListChecks className="w-5 h-5" />
              {showReview ? 'Masquer mes erreurs' : 'Revoir mes erreurs'}
            </button>
          ) : (
            <p className="min-h-[56px] px-6 py-3 rounded-2xl bg-success-soft text-success font-bold inline-flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> Aucune erreur : bravo !
            </p>
          )}
          <button
            type="button"
            onClick={replay}
            className="min-h-[56px] px-6 py-3 rounded-2xl bg-primary text-white font-bold text-base inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:scale-[0.98] transition-all"
          >
            <RotateCcw className="w-5 h-5" />
            Rejouer
          </button>
        </div>

        {showReview ? (
          <section aria-label="Mes erreurs" className="space-y-4">
            <ol className="space-y-4">
              {mistakes.map((answer, index) => (
                <li key={`${answer.item.index}-${index}`} className="bg-surface rounded-3xl border border-border p-5 md:p-6 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary">
                    Erreur {index + 1}
                    {answer.item.question.topic ? ` · ${answer.item.question.topic}` : ''}
                  </p>
                  <MathText className="font-semibold text-text-primary">{answer.item.question.question}</MathText>
                  <p className="text-error">
                    <span className="font-bold">Ta réponse : </span>
                    <MathText inline>{answer.item.choices[answer.chosenIndex].text}</MathText>
                  </p>
                  <p className="text-success">
                    <span className="font-bold">Bonne réponse : </span>
                    <MathText inline>{correctChoiceText(answer.item)}</MathText>
                  </p>
                  {answer.item.question.explanation ? (
                    <MathText className="text-sm text-text-secondary">{answer.item.question.explanation}</MathText>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {backLink ? <div className="text-center">{backLink}</div> : null}
      </div>
    );
  }

  const progress = ((position + (answered ? 1 : 0)) / total) * 100;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm font-bold text-text-secondary">
          <span>
            Question {position + 1}/{total}
          </span>
          <span>
            {score} bonne{score > 1 ? 's' : ''} réponse{score > 1 ? 's' : ''}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progression"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={position + (answered ? 1 : 0)}
          className="h-2.5 rounded-full bg-surface-strong overflow-hidden"
        >
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div
        ref={questionRef}
        tabIndex={-1}
        className="bg-surface rounded-3xl border border-border p-6 md:p-8 shadow-sm outline-none scroll-mt-28"
      >
        <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary mb-3">
          {isTrueFalse ? 'Vrai ou faux ?' : 'Choisis la bonne réponse'}
        </p>
        <MathText className="text-lg md:text-xl font-semibold text-text-primary">{current.question.question}</MathText>
      </div>

      <div className={cn('grid gap-3', isTrueFalse ? 'grid-cols-2' : 'grid-cols-1')}>
        {current.choices.map((choice, index) => {
          const state = !answered ? 'idle' : choice.correct ? 'correct' : chosen === index ? 'wrong' : 'dim';
          return (
            <button
              key={`${current.index}-${index}`}
              type="button"
              onClick={() => choose(index)}
              disabled={answered}
              aria-pressed={chosen === index}
              className={cn(
                'w-full min-h-[64px] rounded-2xl border-2 px-4 py-4 font-semibold transition-all flex items-center gap-3',
                isTrueFalse ? 'justify-center text-center text-xl' : 'text-left text-base md:text-lg',
                state === 'idle' && 'border-border bg-surface hover:border-primary hover:bg-primary-soft active:scale-[0.98] cursor-pointer',
                state === 'correct' && 'border-success bg-success-soft',
                state === 'wrong' && 'border-error bg-error-soft',
                state === 'dim' && 'border-border-light bg-surface opacity-60'
              )}
            >
              {!isTrueFalse ? (
                <span
                  aria-hidden="true"
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0',
                    state === 'correct' ? 'bg-success text-white' : state === 'wrong' ? 'bg-error text-white' : 'bg-surface-strong text-text-secondary'
                  )}
                >
                  {LETTERS[index]}
                </span>
              ) : null}
              <MathText inline className={cn('text-text-primary', !isTrueFalse && 'flex-1 min-w-0')}>
                {choice.text}
              </MathText>
              {state === 'correct' ? <CheckCircle2 aria-label="bonne réponse" className="w-6 h-6 text-success shrink-0" /> : null}
              {state === 'wrong' ? <XCircle aria-label="ta réponse" className="w-6 h-6 text-error shrink-0" /> : null}
            </button>
          );
        })}
      </div>

      {answered && lastAnswer ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            'rounded-3xl border-2 p-5 md:p-6 space-y-3',
            lastAnswer.correct ? 'border-success bg-success-soft' : 'border-error bg-error-soft'
          )}
        >
          <p className={cn('text-lg font-bold flex items-center gap-2', lastAnswer.correct ? 'text-success' : 'text-error')}>
            {lastAnswer.correct ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
            {lastAnswer.correct ? 'Bonne réponse !' : 'Mauvaise réponse'}
          </p>
          {!lastAnswer.correct ? (
            <p className="text-text-primary">
              <span className="font-bold">La bonne réponse : </span>
              <MathText inline>{correctChoiceText(current)}</MathText>
            </p>
          ) : null}
          {current.question.explanation ? (
            <MathText className="text-text-secondary">{current.question.explanation}</MathText>
          ) : null}
          <button
            ref={nextButtonRef}
            type="button"
            onClick={next}
            className="w-full sm:w-auto min-h-[56px] px-8 py-3 bg-primary text-white rounded-2xl font-bold text-base inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:scale-[0.98] transition-all"
          >
            {position + 1 < total ? 'Suivant' : 'Voir mon résultat'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
