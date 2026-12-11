import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpenCheck, CalendarRange, Clock, FileText, GraduationCap, Timer, Users } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { MathText } from '../../components/MathText';
import type { OlympiadMockTest, OlympiadTheme } from '../../admin/types';
import {
  OLYMPIAD_ANNALES_PATH,
  OLYMPIAD_DOMAINS,
  OLYMPIAD_LEVELS,
  OLYMPIAD_MOCK_TESTS_PATH,
  OLYMPIADS_PATH,
  getOlympiadLevel,
  olympiadMockTestPath,
  olympiadThemePath,
} from '../../data/olympiadConfig';
import {
  CLUB_GUIDE,
  OLYMPIAD_PARENTS_PATH,
  PLAN_LEVEL_IDS,
  REGISTRATION_TIPS,
  SESSION_FLOW,
  TEACHERS_INTRO,
  findPlanTheme,
  numberedPlan,
  type PlanLevelId,
  type PlanSession,
} from '../../data/olympiadGuides';
import { cn } from '../../lib/utils';
import { BackLink } from './OlympiadStates';
import { useMockTests } from './useOlympiadData';

const SECTIONS = [
  { id: 'club', title: 'Monter un club olympiade', icon: Users },
  { id: 'plan', title: 'Plan de 30 séances', icon: CalendarRange },
  { id: 'seance', title: 'Déroulé type d’une séance', icon: Clock },
  { id: 'fiches', title: 'Fiches professeur', icon: FileText },
  { id: 'inscription', title: 'Préparer les inscriptions', icon: GraduationCap },
];

function SectionTitle({ id }: { id: string }) {
  const index = SECTIONS.findIndex((section) => section.id === id);
  const section = SECTIONS[index];
  const Icon = section.icon;
  return (
    <h2 id={`${id}-title`} className="text-2xl font-bold text-text-primary flex items-center gap-3">
      <span className="w-10 h-10 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5" />
      </span>
      {index + 1}. {section.title}
    </h2>
  );
}

function SessionLine({
  session,
  planLevelId,
  themes,
  tests,
}: {
  session: PlanSession;
  planLevelId: PlanLevelId;
  themes: OlympiadTheme[];
  tests: OlympiadMockTest[];
}) {
  if (session.mockTest) {
    const test = tests.find((item) => item.levelId === planLevelId && item.number === session.mockTest);
    const label = `Test blanc n°${session.mockTest}`;
    return (
      <span className="inline-flex items-center gap-2 font-bold">
        <Timer className="w-4 h-4 text-orange-600" />
        {test ? <Link to={olympiadMockTestPath(test)} className="text-primary underline">{label}</Link> : <span className="text-text-primary">{label}</span>}
        {!test ? <span className="text-xs font-normal text-text-tertiary">(bientôt en ligne)</span> : null}
      </span>
    );
  }
  if (session.theme) {
    const theme = findPlanTheme(themes, planLevelId, session);
    return (
      <span className="inline-flex flex-wrap items-baseline gap-x-2">
        {theme ? (
          <Link to={olympiadThemePath(theme)} className="font-bold text-primary underline">
            <MathText inline>{session.theme.title}</MathText>
          </Link>
        ) : (
          <MathText inline className="text-text-primary">{session.theme.title}</MathText>
        )}
        <span className="text-xs text-text-tertiary">
          {OLYMPIAD_DOMAINS[session.theme.domain].label}
          {session.note ? ` · ${session.note}` : ''}
          {!theme ? ' · bientôt en ligne' : ''}
        </span>
      </span>
    );
  }
  return <span className="text-text-secondary italic">{session.label}</span>;
}

/** /olympiades/enseignants : guide du club, plan de séances, déroulé, fiches professeur, inscriptions. */
const OlympiadTeachersPage = () => {
  const [planLevel, setPlanLevel] = useState<PlanLevelId>('beta');
  const state = useMockTests();
  const themes = state.status === 'ready' ? state.themes : [];
  const tests = state.status === 'ready' ? state.tests : [];
  const plan = numberedPlan(planLevel);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12">
      <SEO
        title="Espace enseignants – Olympiades de mathématiques"
        description="Animer un club olympiade de mathématiques : organisation, plan de 30 séances pour Gamma, Bêta et Alpha, déroulé d’une séance de 90 minutes, fiches professeur."
      />
      <div className="max-w-4xl mx-auto space-y-10">
        <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

        <header className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">
            Espace enseignants <span lang="ar" dir="rtl" className="text-2xl md:text-3xl text-text-secondary">فضاء الأساتذة</span>
          </h1>
          <p className="text-text-secondary">{TEACHERS_INTRO}</p>
          <nav aria-label="Sommaire" className="flex flex-wrap gap-2 pt-2">
            {SECTIONS.map((section, index) => (
              <a key={section.id} href={`#${section.id}`} className="px-3 py-2 rounded-2xl border border-border bg-surface text-sm font-bold text-text-secondary hover:border-primary hover:text-primary">
                {index + 1}. {section.title}
              </a>
            ))}
          </nav>
        </header>

        <section id="club" aria-labelledby="club-title" className="space-y-4 scroll-mt-24">
          <SectionTitle id="club" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CLUB_GUIDE.map((part) => (
              <div key={part.title} className="rounded-3xl border border-border bg-surface p-5 space-y-2">
                <h3 className="font-bold text-text-primary">{part.title}</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-secondary">
                  {part.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-sm text-text-secondary">
            À transmettre aux familles : la{' '}
            <Link to={OLYMPIAD_PARENTS_PATH} className="font-bold text-primary underline">page Parents</Link>, en français et en arabe.
          </p>
        </section>

        <section id="plan" aria-labelledby="plan-title" className="space-y-4 scroll-mt-24">
          <SectionTitle id="plan" />
          <p className="text-sm text-text-secondary">
            Une séance par semaine d’octobre à mai, domaines alternés. Les thèmes déjà en ligne sont des liens ; à recaler sur les dates réelles des épreuves de l’année.
          </p>
          <div role="tablist" aria-label="Niveau du plan" className="flex gap-2">
            {PLAN_LEVEL_IDS.map((levelId) => {
              const level = getOlympiadLevel(levelId)!;
              const isActive = levelId === planLevel;
              return (
                <button
                  key={levelId}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setPlanLevel(levelId)}
                  className={cn(
                    'min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold border transition-all',
                    isActive ? cn(level.color.solid, 'text-white border-transparent') : 'bg-surface text-text-secondary border-border hover:border-primary'
                  )}
                >
                  {level.name} <span className={cn('text-xs', isActive ? 'text-white/80' : 'text-text-tertiary')}>{level.classes}</span>
                </button>
              );
            })}
          </div>
          <div role="tabpanel" aria-label={`Plan ${getOlympiadLevel(planLevel)?.name}`} className="rounded-3xl border border-border bg-surface divide-y divide-border-light">
            {plan.map((month) => (
              <div key={month.month} className="p-4 md:p-5 grid grid-cols-1 md:grid-cols-[120px_1fr] gap-2">
                <h3 className="font-bold text-text-primary">{month.month}</h3>
                <ol className="space-y-2">
                  {month.sessions.map(({ number, session }) => (
                    <li key={number} className="flex items-baseline gap-3 text-sm">
                      <span className="shrink-0 w-10 text-xs font-bold text-text-tertiary">S{number}</span>
                      <SessionLine session={session} planLevelId={planLevel} themes={themes} tests={tests} />
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>

        <section id="seance" aria-labelledby="seance-title" className="space-y-4 scroll-mt-24">
          <SectionTitle id="seance" />
          <div className="rounded-3xl border border-border bg-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-surface-muted text-xs uppercase tracking-wider text-text-tertiary">
                  <th className="px-4 py-3">Temps</th>
                  <th className="px-4 py-3">Activité</th>
                  <th className="px-4 py-3">Série du thème</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                {SESSION_FLOW.map((step) => (
                  <tr key={step.activity}>
                    <td className="px-4 py-3 font-bold text-text-primary whitespace-nowrap">{step.minutes} min</td>
                    <td className="px-4 py-3 text-text-secondary">{step.activity}</td>
                    <td className="px-4 py-3 text-text-secondary whitespace-nowrap">{step.seriesLabel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-text-secondary">
            Chaque thème en ligne contient ces séries : la séance se prépare en ouvrant la page du thème et ses fichiers.
          </p>
        </section>

        <section id="fiches" aria-labelledby="fiches-title" className="space-y-4 scroll-mt-24">
          <SectionTitle id="fiches" />
          <p className="text-sm text-text-secondary">
            Sur la page de chaque thème, le bouton <strong className="text-text-primary">Professeur</strong> affiche les corrigés professeur, le guide de séance et les conseils d’animation.
          </p>
          {state.status === 'loading' ? <p className="text-sm text-text-tertiary">Chargement des thèmes…</p> : null}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OLYMPIAD_LEVELS.map((level) => {
              const list = themes.filter((theme) => theme.levelId === level.id);
              if (!list.length) return null;
              return (
                <div key={level.id} className="rounded-3xl border border-border bg-surface p-5 space-y-2">
                  <h3 className="font-bold text-text-primary flex items-center gap-2">
                    <span className={cn('px-2 py-0.5 rounded-lg text-white text-xs', level.color.solid)}>{level.name}</span>
                    <span className="text-sm text-text-secondary font-normal">{level.classes}</span>
                  </h3>
                  <ul className="space-y-1 text-sm">
                    {list.map((theme) => (
                      <li key={theme.id}>
                        <Link to={olympiadThemePath(theme)} className="text-primary underline">{theme.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        <section id="inscription" aria-labelledby="inscription-title" className="space-y-4 scroll-mt-24">
          <SectionTitle id="inscription" />
          <ul className="list-disc pl-5 space-y-1 text-sm text-text-secondary">
            {REGISTRATION_TIPS.map((tip) => <li key={tip}>{tip}</li>)}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Link to={OLYMPIAD_MOCK_TESTS_PATH} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl border border-border bg-surface text-sm font-bold hover:border-primary hover:text-primary">
              <Timer className="w-4 h-4" /> Tests blancs
            </Link>
            <Link to={OLYMPIAD_ANNALES_PATH} className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl border border-border bg-surface text-sm font-bold hover:border-primary hover:text-primary">
              <BookOpenCheck className="w-4 h-4" /> Annales
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default OlympiadTeachersPage;
