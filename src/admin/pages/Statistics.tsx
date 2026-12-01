import React from 'react';
import { ChevronDown, ChevronRight, Download, Eye, FileSearch, Gamepad2, Trophy } from 'lucide-react';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../components/AdminStates';
import { courseService, resourceService, statsService, type StatCounter } from '../../lib/firestore';
import { getAcademicLevels } from '../../data/academicConfig';
import { formatNote } from '../../lib/quiz';
import { cn } from '../../lib/utils';
import { aggregateStats, getPeriodRange, type FormatCounts } from '../lib/statsAggregation';
import type { Course, Resource } from '../types';

type PeriodKey = '7d' | '30d' | 'all';

const PERIODS: Array<{ value: PeriodKey; label: string }> = [
  { value: '7d', label: '7 jours' },
  { value: '30d', label: '30 jours' },
  { value: 'all', label: 'Depuis le début' },
];

const levels = getAcademicLevels();
const numberFormat = new Intl.NumberFormat('fr-FR');
const formatCount = (value: number) => numberFormat.format(value);

const TH = 'px-4 py-3 text-xs font-bold uppercase tracking-wider text-text-tertiary whitespace-nowrap';
const TD = 'px-4 py-3 text-sm text-text-secondary whitespace-nowrap';

function FormatCells({ formats }: { formats: FormatCounts }) {
  return (
    <>
      <td className={cn(TD, 'text-right')}>{formatCount(formats.pdf)}</td>
      <td className={cn(TD, 'text-right')}>{formatCount(formats.word)}</td>
      <td className={cn(TD, 'text-right')}>{formatCount(formats.latex)}</td>
    </>
  );
}

function getLoadErrorMessage(error: unknown) {
  const code = (error as { code?: string } | null)?.code;
  if (code === 'permission-denied') {
    return 'Les statistiques ne sont pas encore lisibles : publiez dans Firebase le bloc « Statistiques anonymes » du fichier firestore.rules, puis réessayez.';
  }
  return 'Impossible de charger les statistiques pour le moment.';
}

const Statistics = () => {
  const [period, setPeriod] = React.useState<PeriodKey>('30d');
  const [levelId, setLevelId] = React.useState('');
  const [counters, setCounters] = React.useState<StatCounter[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [resources, setResources] = React.useState<Resource[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  const [expandedLesson, setExpandedLesson] = React.useState<string | null>(null);
  const [reloadToken, setReloadToken] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        const range = period === 'all' ? 'all' : getPeriodRange(period === '7d' ? 7 : 30);
        const [counterData, courseData, resourceData] = await Promise.all([
          statsService.getCounters(range),
          courses.length ? Promise.resolve(courses) : courseService.getCourses({ includeDrafts: true, maxResults: 500 }),
          resources.length ? Promise.resolve(resources) : resourceService.getResources({ includeDrafts: true, maxResults: 500 }),
        ]);
        if (cancelled) return;
        setCounters(counterData);
        setCourses(courseData);
        setResources(resourceData);
      } catch (err) {
        console.error('Unable to load statistics:', err);
        if (!cancelled) setError(getLoadErrorMessage(err));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
    // Les cours et ressources sont chargés une seule fois.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, reloadToken]);

  const summary = React.useMemo(
    () => aggregateStats(counters, { courses, resources, levelId }),
    [counters, courses, resources, levelId]
  );

  const totals = [
    { label: 'Aperçus', value: formatCount(summary.totals.previews), icon: FileSearch },
    { label: 'Téléchargements', value: formatCount(summary.totals.downloads), icon: Download },
    { label: 'Visites de leçons', value: formatCount(summary.totals.visits), icon: Eye },
    { label: 'Parties de jeu', value: formatCount(summary.totals.plays), icon: Gamepad2 },
    {
      label: 'Score moyen aux jeux',
      value: summary.totals.averageNote === null ? '—' : `${formatNote(summary.totals.averageNote)}/20`,
      icon: Trophy,
    },
  ];
  const hasData = summary.lessons.length > 0;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Statistiques"
        description="Aperçus, téléchargements, visites et parties de jeu, comptés sans aucune donnée personnelle (ni nom, ni adresse IP). Un aperçu (document ouvert sur le site) n'est compté comme téléchargement que si l'élève clique ensuite sur « Télécharger »."
      />

      <div className="bg-surface p-4 rounded-3xl border border-border shadow-sm flex flex-col md:flex-row md:items-center gap-4">
        <div role="group" aria-label="Période" className="inline-flex p-1 bg-surface-strong rounded-2xl">
          {PERIODS.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={period === item.value}
              onClick={() => setPeriod(item.value)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-bold transition-all',
                period === item.value ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-primary'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm font-bold text-text-primary">
          Niveau
          <select
            value={levelId}
            onChange={(event) => setLevelId(event.target.value)}
            className="px-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm font-normal outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">Tous les niveaux</option>
            {levels.map((level) => (
              <option key={level.id} value={level.id}>
                {level.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <AdminLoadingState message="Chargement des statistiques..." />
      ) : error ? (
        <div className="bg-surface rounded-3xl border border-border shadow-sm">
          <AdminErrorState message={error} onRetry={() => setReloadToken((token) => token + 1)} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {totals.map((item) => (
              <div key={item.label} className="bg-surface p-5 rounded-3xl border border-border shadow-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-text-tertiary">
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </div>
                <div className="mt-2 text-3xl font-bold text-text-primary">{item.value}</div>
              </div>
            ))}
          </div>

          {!hasData ? (
            <div className="bg-surface rounded-3xl border border-border shadow-sm">
              <AdminEmptyState message="Aucune donnée pour cette période et ce niveau. Les compteurs démarrent à la mise en ligne de cette version du site." />
            </div>
          ) : (
            <>
              <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
                <div className="p-6 border-b border-border-light">
                  <h2 className="text-xl font-bold text-text-primary">Par leçon</h2>
                  <p className="text-sm text-text-secondary mt-1">Cliquez sur une leçon pour voir le détail par document et par format.</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-surface-muted">
                      <tr>
                        <th className={TH}>Leçon</th>
                        <th className={TH}>Niveau</th>
                        <th className={cn(TH, 'text-right')}>Visites</th>
                        <th className={cn(TH, 'text-right')}>Aperçus</th>
                        <th className={cn(TH, 'text-right')}>Téléchargements</th>
                        <th className={cn(TH, 'text-right')}>PDF</th>
                        <th className={cn(TH, 'text-right')}>Word</th>
                        <th className={cn(TH, 'text-right')}>LaTeX</th>
                        <th className={cn(TH, 'text-right')}>Parties</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-light">
                      {summary.lessons.map((lesson) => {
                        const isExpanded = expandedLesson === lesson.courseId;
                        return (
                          <React.Fragment key={lesson.courseId}>
                            <tr className={cn('hover:bg-surface-muted', isExpanded && 'bg-surface-muted')}>
                              <td className="px-4 py-3 text-sm font-bold text-text-primary min-w-[16rem]">
                                <button
                                  type="button"
                                  aria-expanded={isExpanded}
                                  disabled={lesson.documents.length === 0}
                                  onClick={() => setExpandedLesson(isExpanded ? null : lesson.courseId)}
                                  className="flex items-start gap-2 text-left hover:text-primary disabled:hover:text-text-primary"
                                >
                                  {lesson.documents.length > 0 ? (
                                    isExpanded ? (
                                      <ChevronDown className="w-4 h-4 mt-0.5 shrink-0" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 mt-0.5 shrink-0" />
                                    )
                                  ) : (
                                    <span className="w-4 shrink-0" />
                                  )}
                                  {lesson.title}
                                </button>
                              </td>
                              <td className={TD}>{lesson.levelLabel}</td>
                              <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(lesson.visits)}</td>
                              <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(lesson.previews)}</td>
                              <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(lesson.downloads)}</td>
                              <FormatCells formats={lesson.formats} />
                              <td className={cn(TD, 'text-right')}>{formatCount(lesson.plays)}</td>
                            </tr>
                            {isExpanded ? (
                              <tr className="bg-surface-muted">
                                <td colSpan={9} className="px-4 pb-4">
                                  <table className="w-full text-left bg-surface rounded-2xl border border-border-light">
                                    <thead>
                                      <tr>
                                        <th className={TH}>Document</th>
                                        <th className={cn(TH, 'text-right')}>Aperçus</th>
                                        <th className={cn(TH, 'text-right')}>Téléchargements</th>
                                        <th className={cn(TH, 'text-right')}>PDF</th>
                                        <th className={cn(TH, 'text-right')}>Word</th>
                                        <th className={cn(TH, 'text-right')}>LaTeX</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border-light">
                                      {lesson.documents.map((document) => (
                                        <tr key={document.key}>
                                          <td className="px-4 py-3 text-sm">
                                            <div className="font-bold text-text-primary">{document.label}</div>
                                            {document.title ? <div className="text-xs text-text-tertiary">{document.title}</div> : null}
                                          </td>
                                          <td className={cn(TD, 'text-right')}>{formatCount(document.previews)}</td>
                                          <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(document.total)}</td>
                                          <FormatCells formats={document.formats} />
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </td>
                              </tr>
                            ) : null}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border-light">
                    <h2 className="text-xl font-bold text-text-primary">Les 10 documents les plus téléchargés</h2>
                  </div>
                  {summary.topDocuments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-surface-muted">
                          <tr>
                            <th className={TH}>#</th>
                            <th className={TH}>Document</th>
                            <th className={cn(TH, 'text-right')}>Aperçus</th>
                            <th className={cn(TH, 'text-right')}>Téléch.</th>
                            <th className={cn(TH, 'text-right')}>PDF</th>
                            <th className={cn(TH, 'text-right')}>Word</th>
                            <th className={cn(TH, 'text-right')}>LaTeX</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-light">
                          {summary.topDocuments.map((document, index) => (
                            <tr key={document.key}>
                              <td className={cn(TD, 'font-bold')}>{index + 1}</td>
                              <td className="px-4 py-3 text-sm min-w-[14rem]">
                                <div className="font-bold text-text-primary">{document.label}</div>
                                <div className="text-xs text-text-tertiary">{document.courseTitle}</div>
                              </td>
                              <td className={cn(TD, 'text-right')}>{formatCount(document.previews)}</td>
                              <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(document.total)}</td>
                              <FormatCells formats={document.formats} />
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <AdminEmptyState message="Aucun téléchargement sur cette période." />
                  )}
                </section>

                <section className="bg-surface rounded-3xl border border-border shadow-sm overflow-hidden">
                  <div className="p-6 border-b border-border-light">
                    <h2 className="text-xl font-bold text-text-primary">Jeux QCM</h2>
                  </div>
                  {summary.quizzes.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead className="bg-surface-muted">
                          <tr>
                            <th className={TH}>Jeu</th>
                            <th className={cn(TH, 'text-right')}>Parties</th>
                            <th className={cn(TH, 'text-right')}>Score moyen</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-light">
                          {summary.quizzes.map((quiz) => (
                            <tr key={quiz.resourceId}>
                              <td className="px-4 py-3 text-sm min-w-[14rem]">
                                <div className="font-bold text-text-primary">{quiz.title}</div>
                                <div className="text-xs text-text-tertiary">{quiz.courseTitle}</div>
                              </td>
                              <td className={cn(TD, 'text-right font-bold text-text-primary')}>{formatCount(quiz.plays)}</td>
                              <td className={cn(TD, 'text-right')}>
                                {quiz.averageNote === null ? '—' : `${formatNote(quiz.averageNote)}/20`}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <AdminEmptyState message="Aucune partie de jeu terminée sur cette période." />
                  )}
                </section>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default Statistics;
