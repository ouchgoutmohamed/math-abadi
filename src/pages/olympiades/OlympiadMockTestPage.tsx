import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Flag, Play, RotateCcw, Timer } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { MathText } from '../../components/MathText';
import { ExerciseCard } from '../../components/olympiades/ExerciseCard';
import { DocumentTypeIcon } from '../../components/olympiades/OlympiadBadges';
import type { OlympiadMockTest, OlympiadTheme } from '../../admin/types';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_MOCK_TESTS_PATH,
  getOlympiadLevel,
  olympiadThemePath,
} from '../../data/olympiadConfig';
import {
  formatClock,
  formatDurationMin,
  mockTestCardExercise,
  readMockTestSession,
  writeMockTestSession,
  type MockTestSession,
} from '../../lib/olympiadMockTest';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading, OlympiadNotFound } from './OlympiadStates';
import { useMockTests } from './useOlympiadData';

const BUTTON = 'min-h-[44px] px-5 py-2.5 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-all';

/** Secondes écoulées depuis le début du chrono, mises à jour chaque seconde. */
function useElapsedSeconds(session: MockTestSession | null) {
  const [now, setNow] = useState(() => Date.now());
  const running = Boolean(session && !session.finishedAt);
  useEffect(() => {
    if (!running) return undefined;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  if (!session) return 0;
  // « now » peut dater d'avant le clic sur « Démarrer » le temps du premier rendu.
  return Math.max(0, Math.floor(((session.finishedAt || now) - session.startedAt) / 1000));
}

function TestHeader({ test }: { test: OlympiadMockTest }) {
  const level = getOlympiadLevel(test.levelId);
  return (
    <header className="flex items-start gap-4">
      <DocumentTypeIcon type="test-blanc" className="w-14 h-14 shrink-0 rounded-2xl" />
      <div className="space-y-1">
        <h1 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight">{test.title}</h1>
        <p className="text-text-secondary">
          Test blanc · {level?.name} ({level?.classes})
          {test.competition ? ` · format ${OLYMPIAD_COMPETITIONS[test.competition]}` : ''}
        </p>
      </div>
    </header>
  );
}

/** Avant : format, durée, barème, consignes, puis « Démarrer le chrono ». */
function BeforeStart({ test, onStart }: { test: OlympiadMockTest; onStart: () => void }) {
  const maxPoints = test.exercises.length * test.pointsPerExercise;
  return (
    <section aria-label="Avant de commencer" className="rounded-[32px] border border-border bg-surface shadow-sm p-6 md:p-8 space-y-5">
      <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <dt className="text-text-tertiary font-bold">Durée</dt>
          <dd className="text-lg font-bold text-text-primary">{formatDurationMin(test.durationMin)}</dd>
        </div>
        <div>
          <dt className="text-text-tertiary font-bold">Exercices</dt>
          <dd className="text-lg font-bold text-text-primary">{test.exercises.length}</dd>
        </div>
        <div>
          <dt className="text-text-tertiary font-bold">Barème</dt>
          <dd className="text-lg font-bold text-text-primary">{test.pointsPerExercise} pts / exercice</dd>
        </div>
        <div>
          <dt className="text-text-tertiary font-bold">Total</dt>
          <dd className="text-lg font-bold text-text-primary">{maxPoints} pts</dd>
        </div>
      </dl>
      <p className="text-sm text-text-secondary"><strong className="text-text-primary">Format :</strong> {test.format}</p>
      {test.instructions?.trim() ? (
        <div className="rounded-2xl bg-surface-muted p-4 text-sm text-text-primary">
          <p className="font-bold mb-1">Consignes</p>
          <MathText>{test.instructions}</MathText>
        </div>
      ) : null}
      <p className="text-sm text-text-secondary">
        Prépare des feuilles et un crayon. Le chrono est gardé dans ce navigateur : tu peux fermer la page et revenir.
      </p>
      <button type="button" onClick={onStart} className={cn(BUTTON, 'bg-primary text-white hover:bg-primary-hover')}>
        <Play className="w-4 h-4" /> Démarrer le chrono
      </button>
    </section>
  );
}

/** Pendant : chrono, un énoncé à la fois, sans indication ni correction. */
function DuringTest({ test, elapsed, onFinish }: { test: OlympiadMockTest; elapsed: number; onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const remaining = test.durationMin * 60 - elapsed;
  const exercise = test.exercises[index];

  return (
    <section aria-label="Test en cours" className="space-y-5">
      <div className="sticky top-20 z-10 rounded-2xl border border-border bg-surface/95 backdrop-blur shadow-sm px-4 py-3 flex flex-wrap items-center gap-3">
        <span
          role="timer"
          aria-label={remaining > 0 ? 'Temps restant' : 'Temps écoulé'}
          className={cn('inline-flex items-center gap-2 text-xl font-bold tabular-nums', remaining > 0 ? 'text-text-primary' : 'text-error')}
        >
          <Timer className="w-5 h-5" />
          {remaining > 0 ? formatClock(remaining) : `+${formatClock(-remaining)}`}
        </span>
        <span className="text-sm text-text-tertiary mr-auto">{remaining > 0 ? 'restant' : 'temps écoulé : termine quand tu veux'}</span>
        {confirming ? (
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-text-primary">Terminer le test ?</span>
            <button type="button" onClick={onFinish} className={cn(BUTTON, 'bg-primary text-white hover:bg-primary-hover min-h-[36px] py-1.5')}>
              Oui, terminer
            </button>
            <button type="button" onClick={() => setConfirming(false)} className={cn(BUTTON, 'border border-border text-text-secondary min-h-[36px] py-1.5')}>
              Continuer
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => setConfirming(true)} className={cn(BUTTON, 'border border-primary text-primary hover:bg-primary hover:text-white min-h-[36px] py-1.5')}>
            <Flag className="w-4 h-4" /> Terminer
          </button>
        )}
      </div>

      <nav aria-label="Exercices du test" className="flex flex-wrap gap-2">
        {test.exercises.map((item, itemIndex) => (
          <button
            key={itemIndex}
            type="button"
            aria-current={itemIndex === index ? 'step' : undefined}
            onClick={() => setIndex(itemIndex)}
            className={cn(
              'w-11 h-11 rounded-2xl text-sm font-bold border transition-all',
              itemIndex === index ? 'bg-primary text-white border-primary' : 'bg-surface border-border text-text-secondary hover:border-primary'
            )}
          >
            {itemIndex + 1}
          </button>
        ))}
      </nav>

      <article aria-label={`Exercice ${index + 1}`} className="rounded-[32px] border border-border bg-surface shadow-sm p-5 md:p-8 space-y-4">
        <h2 className="text-lg font-bold text-text-primary">
          Exercice {index + 1} / {test.exercises.length}
          {exercise.title ? <span className="font-normal text-text-secondary"> — {exercise.title}</span> : null}
          <span className="ml-2 text-sm font-bold text-text-tertiary">({test.pointsPerExercise} pts)</span>
        </h2>
        <MathText className="text-text-primary">{exercise.statement}</MathText>
      </article>

      <div className="flex justify-between gap-3">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
          className={cn(BUTTON, 'border border-border text-text-secondary disabled:opacity-40')}
        >
          <ChevronLeft className="w-4 h-4" /> Exercice précédent
        </button>
        <button
          type="button"
          disabled={index === test.exercises.length - 1}
          onClick={() => setIndex(index + 1)}
          className={cn(BUTTON, 'border border-border text-text-secondary disabled:opacity-40')}
        >
          Exercice suivant <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
}

/** Après : temps mis, auto-évaluation exercice par exercice, corrections et thèmes à revoir. */
function AfterTest({
  test,
  session,
  elapsed,
  themes,
  onScore,
  onRestart,
}: {
  test: OlympiadMockTest;
  session: MockTestSession;
  elapsed: number;
  themes: OlympiadTheme[];
  onScore: (index: number, score: number | null) => void;
  onRestart: () => void;
}) {
  const points = test.pointsPerExercise;
  const scored = session.scores.filter((score): score is number => typeof score === 'number');
  const total = scored.reduce((sum, score) => sum + score, 0);
  const maxPoints = test.exercises.length * points;
  const toReview = useMemo(() => {
    const ids = new Set<string>();
    test.exercises.forEach((exercise, index) => {
      const score = session.scores[index];
      if (exercise.themeId && typeof score === 'number' && score < points / 2) ids.add(exercise.themeId);
    });
    return themes.filter((theme) => ids.has(theme.id));
  }, [test.exercises, session.scores, points, themes]);

  return (
    <section aria-label="Test terminé" className="space-y-6">
      <div className="rounded-[32px] border border-border bg-surface shadow-sm p-6 md:p-8 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-2xl font-bold text-text-primary">
            Test terminé en {formatClock(elapsed)}
            {elapsed > test.durationMin * 60 ? <span className="ml-2 text-sm text-error">(temps dépassé)</span> : null}
          </h2>
          <p className="text-2xl font-bold text-primary" aria-live="polite">
            {total} / {maxPoints} pts
            {scored.length < test.exercises.length ? (
              <span className="block text-xs font-bold text-text-tertiary text-right">
                {test.exercises.length - scored.length} exercice(s) à noter
              </span>
            ) : null}
          </p>
        </div>
        <p className="text-sm text-text-secondary">
          Pour chaque exercice, lis la correction et le barème, puis donne-toi une note honnête : une idée juste mal rédigée ne vaut pas tous les points.
        </p>
        {toReview.length > 0 ? (
          <div className="rounded-2xl bg-warning-soft p-4 text-sm">
            <p className="font-bold text-text-primary mb-2">Thèmes à revoir</p>
            <ul className="flex flex-wrap gap-2">
              {toReview.map((theme) => (
                <li key={theme.id}>
                  <Link to={olympiadThemePath(theme)} className="inline-flex px-3 py-1.5 rounded-xl bg-surface border border-border font-bold text-primary hover:border-primary">
                    {theme.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <button type="button" onClick={onRestart} className={cn(BUTTON, 'border border-border text-text-secondary hover:border-primary')}>
          <RotateCcw className="w-4 h-4" /> Recommencer le test
        </button>
      </div>

      <ol className="space-y-6">
        {test.exercises.map((exercise, index) => {
          const score = session.scores[index];
          return (
            <li key={index} className="space-y-3">
              <ExerciseCard exercise={mockTestCardExercise(test, exercise, index)} number={index + 1} selfAssessment={false} />
              <div className="rounded-2xl border border-border bg-surface p-4 space-y-3">
                {exercise.grading?.trim() ? (
                  <div className="text-sm text-text-secondary">
                    <span className="font-bold text-text-primary">Barème : </span>
                    <MathText inline>{exercise.grading}</MathText>
                  </div>
                ) : null}
                <fieldset className="flex flex-wrap items-center gap-2">
                  <legend className="text-sm font-bold text-text-primary mb-2">Ma note pour l’exercice {index + 1}</legend>
                  {Array.from({ length: points + 1 }, (_, value) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={score === value}
                      onClick={() => onScore(index, score === value ? null : value)}
                      className={cn(
                        'w-10 h-10 rounded-xl border text-sm font-bold transition-all',
                        score === value ? 'bg-primary text-white border-primary' : 'border-border text-text-secondary hover:border-primary'
                      )}
                    >
                      {value}
                    </button>
                  ))}
                </fieldset>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** /olympiades/tests-blancs/beta/1 : avant (consignes), pendant (chrono), après (corrections et note). */
const OlympiadMockTestPage = () => {
  const { levelId, number } = useParams();
  const state = useMockTests();
  const test = state.status === 'ready' ? state.tests.find((item) => item.levelId === levelId && String(item.number) === number) : undefined;
  const [session, setSession] = useState<MockTestSession | null>(null);
  const elapsed = useElapsedSeconds(session);

  useEffect(() => {
    setSession(test ? readMockTestSession(test.id) : null);
  }, [test]);

  if (state.status === 'loading') return <OlympiadLoading label="Chargement du test blanc" />;
  if (state.status === 'error' || !test || !test.exercises?.length) {
    return <OlympiadNotFound message="Ce test blanc est introuvable." backTo={OLYMPIAD_MOCK_TESTS_PATH} backLabel="Voir les tests blancs" />;
  }

  const save = (next: MockTestSession | null) => {
    setSession(next);
    writeMockTestSession(test.id, next);
  };
  const level = getOlympiadLevel(test.levelId);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-8">
      <SEO
        title={`${test.title} – Test blanc olympiades ${level?.name || ''}`}
        description={`Test blanc chronométré des olympiades de mathématiques (${level?.name}, ${level?.classes}) : ${test.format}. Corrections et barème à la fin.`}
      />
      <div className="max-w-3xl mx-auto space-y-8">
        <BackLink to={OLYMPIAD_MOCK_TESTS_PATH}>Tests blancs</BackLink>
        <TestHeader test={test} />
        {!session ? (
          <BeforeStart test={test} onStart={() => save({ startedAt: Date.now(), scores: test.exercises.map(() => null) })} />
        ) : !session.finishedAt ? (
          <DuringTest test={test} elapsed={elapsed} onFinish={() => save({ ...session, finishedAt: Date.now() })} />
        ) : (
          <AfterTest
            test={test}
            session={session}
            elapsed={elapsed}
            themes={state.status === 'ready' ? state.themes : []}
            onScore={(index, score) => {
              const scores = test.exercises.map((_, itemIndex) => session.scores[itemIndex] ?? null);
              scores[index] = score;
              save({ ...session, scores });
            }}
            onRestart={() => save(null)}
          />
        )}
      </div>
    </div>
  );
};

export default OlympiadMockTestPage;
