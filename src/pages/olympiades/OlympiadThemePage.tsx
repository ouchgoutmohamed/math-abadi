import React, { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Clock, Tag } from 'lucide-react';
import type { OlympiadTheme } from '../../admin/types';
import { MathText } from '../../components/MathText';
import { PracticeSection, type LessonQuiz } from '../../components/PracticeSection';
import { SEO } from '../../components/SEO';
import { LevelBadge, StarsBadge } from '../../components/olympiades/OlympiadBadges';
import { ThemeDocuments } from '../../components/olympiades/ThemeDocuments';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_DOMAINS,
  OLYMPIAD_QUIZ_LABELS,
  getOlympiadLevel,
  olympiadQuizPath,
  olympiadSeriesPath,
  olympiadThemePath,
  type OlympiadSeriesType,
} from '../../data/olympiadConfig';
import { useDoneThemes } from '../../lib/olympiadProgress';
import { parseQuizJson } from '../../lib/quiz';
import { truncateDescription } from '../../lib/seoRoutes';
import { trackDocumentDownload, trackDocumentPreview, trackLessonVisit } from '../../lib/stats';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading, OlympiadNotFound } from './OlympiadStates';
import { themeStatsRef, useThemeContent } from './useOlympiadData';

function ThemeLink({ theme, direction }: { theme: OlympiadTheme; direction: 'prev' | 'next' }) {
  return (
    <Link
      to={olympiadThemePath(theme)}
      className={cn(
        'flex-1 min-w-0 rounded-2xl border border-border bg-surface px-4 py-3 flex items-center gap-3 hover:border-primary transition-all group',
        direction === 'next' && 'justify-end text-right'
      )}
    >
      {direction === 'prev' ? <ArrowLeft className="w-5 h-5 text-text-tertiary shrink-0" /> : null}
      <span className="min-w-0">
        <span className="block text-xs text-text-tertiary">{direction === 'prev' ? 'Thème précédent' : 'Thème suivant'}</span>
        <span className="block font-bold text-text-primary truncate group-hover:text-primary">{theme.title}</span>
      </span>
      {direction === 'next' ? <ArrowRight className="w-5 h-5 text-text-tertiary shrink-0" /> : null}
    </Link>
  );
}

/** /olympiades/beta/combinatoire/principe-des-tiroirs */
const OlympiadThemePage = () => {
  const { levelId, domain, themeSlug } = useParams();
  const level = getOlympiadLevel(levelId);
  const state = useThemeContent(level?.id, domain, themeSlug);
  const { done, toggle } = useDoneThemes();
  const content = state.status === 'ready' ? state.content : null;

  useEffect(() => {
    if (content) trackLessonVisit(themeStatsRef(content.theme));
  }, [content?.theme.id]);

  const quizzes = useMemo<LessonQuiz[]>(
    () =>
      (content?.resources || []).flatMap((resource) => {
        if (resource.type !== 'quiz') return [];
        const parsed = parseQuizJson(resource.quizJson);
        return parsed.ok ? [{ resource, quiz: parsed.quiz }] : [];
      })
        // « Je vérifie la méthode » avant « Je m’entraîne ».
        .sort((left, right) => (left.quiz.mode === right.quiz.mode ? 0 : left.quiz.mode === 'revision' ? -1 : 1)),
    [content]
  );
  const exerciseCounts = useMemo(() => {
    const counts: Partial<Record<OlympiadSeriesType, number>> = {};
    for (const exercise of content?.exercises || []) counts[exercise.seriesType] = (counts[exercise.seriesType] || 0) + 1;
    return counts;
  }, [content]);

  if (!level) return <OlympiadNotFound />;
  const levelBack = `/olympiades/${level.id}${domain ? `/${domain}` : ''}`;
  if (state.status === 'loading') return <OlympiadLoading label="Chargement du thème" />;
  if (state.status === 'error') {
    return <OlympiadNotFound message="Impossible de charger ce thème pour le moment." backTo={levelBack} backLabel={`Retour au niveau ${level.name}`} />;
  }
  if (!content) {
    return <OlympiadNotFound message="Ce thème est introuvable." backTo={levelBack} backLabel={`Retour au niveau ${level.name}`} />;
  }

  const { theme, levelThemes, resources } = content;
  const statsRef = themeStatsRef(theme);
  const sameDomain = levelThemes.filter((item) => item.domain === theme.domain);
  const position = sameDomain.findIndex((item) => item.id === theme.id);
  const previous = position > 0 ? sameDomain[position - 1] : null;
  const next = position >= 0 && position < sameDomain.length - 1 ? sameDomain[position + 1] : null;
  const related = (theme.relatedThemeIds || [])
    .map((id) => content.allThemes.find((item) => item.id === id))
    .filter((item): item is OlympiadTheme => Boolean(item));
  const keywords = (theme.keywords || []).filter(Boolean);
  const isDone = done.has(theme.id);
  const documents = resources.filter((resource) => resource.type !== 'quiz');

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-10">
      <SEO
        title={`${theme.title} – Olympiades ${level.name}`}
        description={truncateDescription(
          `${theme.title} (olympiades, niveau ${level.name}, ${OLYMPIAD_DOMAINS[theme.domain].label}) : fiche méthode, exercices avec indications et corrections${
            keywords.length ? ` – ${keywords.join(', ')}` : ''
          }.`
        )}
        keywords={keywords}
      />

      <BackLink to={levelBack}>
        {level.name} · {OLYMPIAD_DOMAINS[theme.domain].label}
      </BackLink>

      <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr] gap-x-12 gap-y-10">
        <header className="lg:col-span-2 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <LevelBadge levelId={theme.levelId} />
            <StarsBadge stars={theme.stars} />
            {theme.sessions ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-strong px-3 py-1 text-xs font-bold text-text-secondary">
                <Clock className="w-3.5 h-3.5" /> {theme.sessions} séance{theme.sessions > 1 ? 's' : ''}
              </span>
            ) : null}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">{theme.title}</h1>
          {theme.titleAr ? (
            <p lang="ar" dir="rtl" className="text-2xl font-bold text-text-secondary">{theme.titleAr}</p>
          ) : null}
          {keywords.length > 0 ? (
            <ul aria-label="Mots-clés du thème" className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <li key={keyword} className="flex items-center gap-1.5 px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">
                  <Tag className="w-3 h-3" /> {keyword}
                </li>
              ))}
            </ul>
          ) : null}
          {theme.competitions?.length ? (
            <p className="text-sm text-text-secondary">
              Compétitions : {theme.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(', ')}
            </p>
          ) : null}
          {theme.summary ? <MathText className="text-text-secondary">{theme.summary}</MathText> : null}
          <label className="inline-flex items-center gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={isDone}
              onChange={(event) => toggle(theme.id, event.target.checked)}
            />
            <span
              aria-hidden="true"
              className={cn(
                'w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all peer-focus-visible:ring-2 peer-focus-visible:ring-primary',
                isDone ? 'bg-success border-success text-white' : 'border-border-strong'
              )}
            >
              {isDone ? <Check className="w-4 h-4" /> : null}
            </span>
            <span className="text-sm font-bold text-text-primary">Thème fait</span>
          </label>
        </header>

        <div className="lg:col-span-2 min-w-0">
          <ThemeDocuments
            resources={documents}
            exerciseCounts={exerciseCounts}
            getSeriesLink={(type) => olympiadSeriesPath(theme, type)}
            teacherNotes={theme.teacherNotes}
            onDownload={(resource, format, url) => trackDocumentDownload(statsRef, resource, format, url)}
            onPreview={(resource, format, url) => trackDocumentPreview(statsRef, resource, format, url)}
          />
        </div>

        <aside className="lg:col-start-3 lg:row-start-1 lg:row-span-3 min-w-0">
          <div className="lg:sticky lg:top-28">
            <PracticeSection quizzes={quizzes} getQuizLink={(quizId) => olympiadQuizPath(theme, quizId)} modeLabels={OLYMPIAD_QUIZ_LABELS} />
          </div>
        </aside>

        <nav aria-label="Autres thèmes" className="lg:col-span-2 space-y-4 min-w-0">
          {previous || next ? (
            <div className="flex flex-col sm:flex-row gap-3">
              {previous ? <ThemeLink theme={previous} direction="prev" /> : <span className="flex-1 hidden sm:block" />}
              {next ? <ThemeLink theme={next} direction="next" /> : null}
            </div>
          ) : null}
          {related.length > 0 ? (
            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-widest text-text-tertiary">Thèmes liés</h2>
              <ul className="flex flex-wrap gap-2">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link to={olympiadThemePath(item)} className="inline-flex px-3 py-1.5 rounded-full border border-border bg-surface text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all">
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </nav>
      </div>
    </div>
  );
};

export default OlympiadThemePage;
