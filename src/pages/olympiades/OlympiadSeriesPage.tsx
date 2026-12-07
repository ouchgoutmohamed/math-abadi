import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { SEO } from '../../components/SEO';
import { ExerciseCard } from '../../components/olympiades/ExerciseCard';
import { DocumentTypeIcon } from '../../components/olympiades/OlympiadBadges';
import {
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_SERIES_TYPE_ORDER,
  getOlympiadLevel,
  isOlympiadSeriesType,
  olympiadSeriesPath,
  olympiadThemePath,
} from '../../data/olympiadConfig';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading, OlympiadNotFound } from './OlympiadStates';
import { useThemeContent } from './useOlympiadData';

/** /olympiades/beta/combinatoire/principe-des-tiroirs/entrainement : les exercices d'une série, en 3 couches. */
const OlympiadSeriesPage = () => {
  const { levelId, domain, themeSlug, seriesType } = useParams();
  const level = getOlympiadLevel(levelId);
  const state = useThemeContent(level?.id, domain, themeSlug);

  if (!level || !isOlympiadSeriesType(seriesType)) return <OlympiadNotFound />;
  if (state.status === 'loading') return <OlympiadLoading label="Chargement des exercices" />;
  if (state.status === 'error' || !state.content) {
    return <OlympiadNotFound message="Ce thème est introuvable." backTo={`/olympiades/${level.id}`} backLabel={`Retour au niveau ${level.name}`} />;
  }

  const { theme, exercises } = state.content;
  const series = exercises.filter((exercise) => exercise.seriesType === seriesType);
  const otherSeries = OLYMPIAD_SERIES_TYPE_ORDER.filter(
    (type) => type !== seriesType && exercises.some((exercise) => exercise.seriesType === type)
  );
  const info = OLYMPIAD_DOCUMENT_TYPES[seriesType];

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-8">
      <SEO
        title={`${info.label} – ${theme.title} – Olympiades ${level.name}`}
        description={`${info.label} sur « ${theme.title} » (olympiades, niveau ${level.name}) : énoncés, indications et corrections.`}
      />

      <div className="max-w-3xl mx-auto space-y-8">
        <BackLink to={olympiadThemePath(theme)}>{theme.title}</BackLink>

        <header className="flex items-start gap-4">
          <DocumentTypeIcon type={seriesType} className="w-14 h-14 shrink-0 rounded-2xl" />
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-bold text-text-primary leading-tight">{info.label}</h1>
            <p className="text-text-secondary">
              {theme.title} · {level.name}
              <span lang="ar" dir="rtl" className="ml-2 font-bold">{info.labelAr}</span>
            </p>
            <p className="text-sm text-text-tertiary">Cherche d’abord seul : l’indication et la correction s’ouvrent sous chaque énoncé.</p>
          </div>
        </header>

        {series.length > 0 ? (
          <ol className="space-y-6">
            {series.map((exercise, index) => (
              <li key={exercise.id}>
                <ExerciseCard exercise={exercise} number={index + 1} />
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-3xl border border-dashed border-border p-8 text-center text-text-secondary">
            Les exercices de cette série arrivent bientôt.
          </p>
        )}

        {otherSeries.length > 0 ? (
          <nav aria-label="Autres séries du thème" className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-widest text-text-tertiary">Autres séries du thème</h2>
            <ul className="flex flex-wrap gap-2">
              {otherSeries.map((type) => (
                <li key={type}>
                  <Link
                    to={olympiadSeriesPath(theme, type)}
                    className={cn('inline-flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-bold hover:opacity-80 transition-all', OLYMPIAD_DOCUMENT_TYPES[type].className)}
                  >
                    {OLYMPIAD_DOCUMENT_TYPES[type].label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </div>
  );
};

export default OlympiadSeriesPage;
