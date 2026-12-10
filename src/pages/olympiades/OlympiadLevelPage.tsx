import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, ChevronRight, Timer } from 'lucide-react';
import type { OlympiadTheme } from '../../admin/types';
import { SEO } from '../../components/SEO';
import { DOMAIN_ICONS, StarsBadge } from '../../components/olympiades/OlympiadBadges';
import {
  OLYMPIADS_PATH,
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_MOCK_TESTS_PATH,
  OLYMPIAD_DOMAINS,
  getOlympiadLevel,
  isOlympiadDomain,
  olympiadLevelPath,
  olympiadThemePath,
  type OlympiadDomain,
} from '../../data/olympiadConfig';
import { useDoneThemes } from '../../lib/olympiadProgress';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading, OlympiadNotFound } from './OlympiadStates';
import { useLevelThemes } from './useOlympiadData';

/** /olympiades/beta et /olympiades/beta/combinatoire (onglet du domaine ouvert). */
const OlympiadLevelPage = () => {
  const { levelId, domain: domainParam } = useParams();
  const navigate = useNavigate();
  const level = getOlympiadLevel(levelId);
  const state = useLevelThemes(level?.id);
  const { done, toggle } = useDoneThemes();

  const themes = state.status === 'ready' ? state.themes : [];
  const byDomain = useMemo(() => {
    const map = new Map<OlympiadDomain, OlympiadTheme[]>();
    for (const theme of themes) {
      map.set(theme.domain, [...(map.get(theme.domain) || []), theme]);
    }
    return map;
  }, [themes]);

  if (!level) return <OlympiadNotFound />;
  if (domainParam && (!isOlympiadDomain(domainParam) || !level.domains.includes(domainParam))) {
    return <OlympiadNotFound backTo={olympiadLevelPath(level.id)} backLabel={`Retour au niveau ${level.name}`} />;
  }

  // Onglet ouvert : celui de l'adresse, sinon le premier domaine qui a des thèmes.
  const activeDomain: OlympiadDomain =
    (domainParam as OlympiadDomain) || level.domains.find((domain) => byDomain.has(domain)) || level.domains[0];
  const domainThemes = byDomain.get(activeDomain) || [];
  const doneCount = themes.filter((theme) => done.has(theme.id)).length;
  const percent = themes.length ? Math.round((doneCount / themes.length) * 100) : 0;

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-8">
      <SEO
        title={`Olympiades – niveau ${level.name} (${level.classes})`}
        description={`Préparer les olympiades de mathématiques, niveau ${level.name} (${level.classes}) : algèbre, arithmétique, combinatoire et géométrie, thème par thème.`}
      />

      <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

      <header className={cn('rounded-[32px] border-l-8 p-6 md:p-8 space-y-4', level.color.soft, level.color.border)}>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">
            {level.name} <span className="text-2xl md:text-3xl text-text-secondary font-bold">— {level.tagline}</span>
          </h1>
          <span lang="ar" dir="rtl" className="text-2xl font-bold text-text-secondary">{level.nameAr}</span>
        </div>
        <p className="text-text-secondary">
          <strong className="text-text-primary">{level.classes}</strong> · Compétitions :{' '}
          {level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(', ')}
        </p>
        <Link
          to={`${OLYMPIAD_MOCK_TESTS_PATH}/${level.id}`}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-2xl bg-surface border border-border text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all"
        >
          <Timer className="w-4 h-4" /> Tests blancs {level.name}
        </Link>
        {themes.length > 0 ? (
          <div aria-label={`Ma progression : ${doneCount} thèmes faits sur ${themes.length}`} className="max-w-md">
            <div className="flex justify-between text-xs font-bold text-text-secondary mb-1">
              <span>Ma progression</span>
              <span>{doneCount} / {themes.length} thèmes</span>
            </div>
            <div className="h-2.5 rounded-full bg-surface overflow-hidden">
              <div className={cn('h-full rounded-full transition-all', level.color.bar)} style={{ width: `${percent}%` }} />
            </div>
          </div>
        ) : null}
      </header>

      <div role="tablist" aria-label="Domaines" className="flex gap-2 overflow-x-auto pb-1 -mx-4 px-4 snap-x">
        {level.domains.map((domain) => {
          const Icon = DOMAIN_ICONS[domain];
          const isActive = domain === activeDomain;
          const count = byDomain.get(domain)?.length || 0;
          return (
            <button
              key={domain}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => navigate(`${olympiadLevelPath(level.id)}/${domain}`, { replace: true })}
              className={cn(
                'snap-start shrink-0 min-h-[44px] px-4 py-2 rounded-2xl text-sm font-bold inline-flex items-center gap-2 border transition-all',
                isActive ? 'bg-primary text-white border-primary shadow-sm' : 'bg-surface text-text-secondary border-border hover:border-primary'
              )}
            >
              <Icon className="w-4 h-4" />
              {OLYMPIAD_DOMAINS[domain].label}
              <span className={cn('text-xs', isActive ? 'text-white/80' : 'text-text-tertiary')}>{count}</span>
            </button>
          );
        })}
      </div>

      <section role="tabpanel" aria-label={OLYMPIAD_DOMAINS[activeDomain].label} className="space-y-3">
        <p className="text-sm text-text-secondary">
          {OLYMPIAD_DOMAINS[activeDomain].description}
          <span lang="ar" dir="rtl" className="ml-2 font-bold">{OLYMPIAD_DOMAINS[activeDomain].labelAr}</span>
        </p>

        {state.status === 'loading' ? (
          <OlympiadLoading label="Chargement des thèmes" />
        ) : state.status === 'error' ? (
          <p className="text-error text-sm">Impossible de charger les thèmes pour le moment.</p>
        ) : domainThemes.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border p-8 text-center text-text-secondary">
            Les thèmes de ce domaine arrivent bientôt.
          </p>
        ) : (
          <ol className="space-y-3">
            {domainThemes.map((theme, index) => {
              const isDone = done.has(theme.id);
              return (
                <li key={theme.id} className="flex items-stretch gap-2">
                  <label
                    className={cn(
                      'shrink-0 w-12 rounded-2xl border flex items-center justify-center cursor-pointer transition-all',
                      isDone ? 'bg-success text-white border-success' : 'bg-surface border-border text-text-tertiary hover:border-success'
                    )}
                    title={isDone ? 'Thème fait' : 'Marquer comme fait'}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={isDone}
                      onChange={(event) => toggle(theme.id, event.target.checked)}
                      aria-label={`${theme.title} : thème fait`}
                    />
                    {isDone ? <Check className="w-5 h-5" /> : <span className="text-sm font-bold">{index + 1}</span>}
                  </label>
                  <Link
                    to={olympiadThemePath(theme)}
                    className="flex-1 min-w-0 rounded-2xl border border-border bg-surface px-4 py-3 flex items-center gap-3 hover:border-primary hover:shadow-sm transition-all group"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-text-primary group-hover:text-primary">{theme.title}</span>
                      {theme.keywords?.length ? (
                        <span className="block text-xs text-text-tertiary truncate">{theme.keywords.join(' · ')}</span>
                      ) : null}
                    </span>
                    <StarsBadge stars={theme.stars} className="shrink-0" />
                    <ChevronRight className="w-5 h-5 text-text-tertiary shrink-0" />
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
};

export default OlympiadLevelPage;
