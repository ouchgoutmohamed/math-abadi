import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Play, Trophy } from 'lucide-react';
import type { Resource } from '../admin/types';
import { QUIZ_MODE_LABELS, QUIZ_ROUND_SIZE, readBestScore, toPlainText, type QuizData, type QuizMode } from '../lib/quiz';
import { MathText } from './MathText';
import { cn } from '../lib/utils';

export interface LessonQuiz {
  resource: Resource;
  quiz: QuizData;
}

interface PracticeSectionProps {
  quizzes: LessonQuiz[];
  /** Lien vers la page du jeu. */
  getQuizLink: (quizId: string) => string;
  /** Libellés des deux types de jeux (par défaut ceux de la partie Cours). */
  modeLabels?: Record<QuizMode, string>;
}

/** Section « S'entraîner » : une carte par jeu QCM de la leçon. */
export function PracticeSection({ quizzes, getQuizLink, modeLabels = QUIZ_MODE_LABELS }: PracticeSectionProps) {
  return (
    <section
      aria-labelledby="practice-title"
      className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden"
    >
      <div className="p-6 md:p-8 border-b border-border-light flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-secondary-soft text-secondary flex items-center justify-center shrink-0">
          <Gamepad2 className="w-6 h-6" />
        </div>
        <div>
          <h2 id="practice-title" className="text-2xl font-bold text-text-primary">
            S'entraîner
          </h2>
          <p className="text-sm text-text-secondary">Jeux QCM pour tester ce que tu as compris.</p>
        </div>
      </div>

      {quizzes.length > 0 ? (
        <ul className="p-4 md:p-6 space-y-4">
          {quizzes.map(({ resource, quiz }) => {
            const best = readBestScore(resource.id);
            const count = quiz.questions.length;
            return (
              <li key={resource.id} className="rounded-3xl border border-border bg-surface-muted p-5 space-y-4">
                <div className="space-y-2">
                  <span
                    className={cn(
                      'inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider',
                      quiz.mode === 'revision' ? 'bg-primary-soft text-primary' : 'bg-secondary-soft text-secondary'
                    )}
                  >
                    {modeLabels[quiz.mode]}
                  </span>
                  <h3 className="text-lg font-bold text-text-primary leading-snug">
                    <MathText inline>{resource.title || quiz.title}</MathText>
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-secondary">
                    <span>
                      {count > QUIZ_ROUND_SIZE
                        ? `${QUIZ_ROUND_SIZE} questions par partie, tirées parmi ${count}`
                        : `${count} question${count > 1 ? 's' : ''}`}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Trophy className="w-4 h-4 text-accent" />
                      {best ? `Meilleur score : ${best.score}/${best.total}` : 'Pas encore joué'}
                    </span>
                  </div>
                </div>
                <Link
                  to={getQuizLink(resource.id)}
                  aria-label={`Jouer : ${toPlainText(resource.title || quiz.title)}`}
                  className="w-full min-h-[52px] px-6 py-3 bg-primary text-white rounded-2xl font-bold text-base inline-flex items-center justify-center gap-2 hover:bg-primary-hover active:scale-[0.98] transition-all"
                >
                  <Play className="w-5 h-5 fill-white" />
                  Jouer
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-6 md:px-8 py-8 text-sm text-text-secondary">Jeux QCM bientôt disponibles.</p>
      )}
    </section>
  );
}
