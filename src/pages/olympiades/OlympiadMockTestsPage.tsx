import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Timer } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { DocumentTypeIcon } from '../../components/olympiades/OlympiadBadges';
import { OLYMPIAD_COMPETITIONS, OLYMPIAD_LEVELS, OLYMPIADS_PATH, olympiadMockTestPath } from '../../data/olympiadConfig';
import { formatDurationMin, readMockTestSession } from '../../lib/olympiadMockTest';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading } from './OlympiadStates';
import { useMockTests } from './useOlympiadData';

/** /olympiades/tests-blancs[/beta] : les tests blancs chronométrés, niveau par niveau (ou d'un seul niveau). */
const OlympiadMockTestsPage = () => {
  const { levelId } = useParams();
  const state = useMockTests();
  const levels = OLYMPIAD_LEVELS.filter((level) => !levelId || level.id === levelId);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-8">
      <SEO
        title="Tests blancs – Olympiades de mathématiques"
        description="Tests blancs chronométrés au format des olympiades de mathématiques (collège et lycée) : sujet, chrono, puis indications, corrections et barème."
      />

      <div className="max-w-4xl mx-auto space-y-8">
        <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

        <header className="flex items-start gap-4">
          <DocumentTypeIcon type="test-blanc" className="w-14 h-14 shrink-0 rounded-2xl" />
          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight">
              Tests blancs <span lang="ar" dir="rtl" className="text-2xl text-text-secondary">اختبارات تجريبية</span>
            </h1>
            <p className="text-text-secondary">
              Un sujet complet, en temps limité, comme le jour de l’épreuve. Les indications et les corrections s’ouvrent à la fin,
              puis tu notes toi-même chaque exercice avec le barème.
            </p>
          </div>
        </header>

        {state.status === 'loading' ? (
          <OlympiadLoading label="Chargement des tests blancs" />
        ) : state.status === 'error' ? (
          <p className="text-error text-sm">Impossible de charger les tests blancs pour le moment.</p>
        ) : !state.tests.some((test) => levels.some((level) => level.id === test.levelId)) ? (
          <p className="rounded-3xl border border-dashed border-border p-8 text-center text-text-secondary">
            Les tests blancs arrivent bientôt.
          </p>
        ) : (
          <div className="space-y-8">
            {levels.map((level) => {
              const tests = state.tests.filter((test) => test.levelId === level.id);
              if (!tests.length) return null;
              return (
                <section key={level.id} aria-labelledby={`mock-${level.id}`} className="space-y-3">
                  <h2 id={`mock-${level.id}`} className="flex items-baseline gap-3">
                    <span className={cn('px-3 py-1 rounded-xl text-white text-sm font-bold', level.color.solid)}>{level.name}</span>
                    <span className="text-sm text-text-secondary">{level.classes}</span>
                  </h2>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {tests.map((test) => {
                      const session = typeof window === 'undefined' ? null : readMockTestSession(test.id);
                      return (
                        <li key={test.id}>
                          <Link
                            to={olympiadMockTestPath(test)}
                            className="group h-full rounded-3xl border border-border bg-surface p-5 flex flex-col gap-2 hover:border-primary hover:shadow-sm transition-all"
                          >
                            <span className="font-bold text-text-primary group-hover:text-primary">{test.title}</span>
                            <span className="text-sm text-text-secondary">{test.format}</span>
                            <span className="flex flex-wrap items-center gap-3 text-xs font-bold text-text-tertiary">
                              <span className="inline-flex items-center gap-1">
                                <Timer className="w-3.5 h-3.5" /> {formatDurationMin(test.durationMin)}
                              </span>
                              <span>{test.exercises.length} exercices · {test.pointsPerExercise} pts chacun</span>
                              {test.competition ? <span>{OLYMPIAD_COMPETITIONS[test.competition]}</span> : null}
                            </span>
                            <span className="mt-auto pt-1 flex items-center justify-between text-sm font-bold">
                              {session?.finishedAt ? (
                                <span className="inline-flex items-center gap-1 text-success">
                                  <CheckCircle2 className="w-4 h-4" /> Fait
                                </span>
                              ) : session ? (
                                <span className="text-warning">En cours</span>
                              ) : (
                                <span className="text-primary">Commencer</span>
                              )}
                              <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:translate-x-1 group-hover:text-primary transition-all" />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default OlympiadMockTestsPage;
