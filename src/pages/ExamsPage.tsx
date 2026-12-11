import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, Award, FileCheck2, FileText, GraduationCap, Landmark, Lightbulb, RotateCcw, Search, Trophy } from 'lucide-react';
import { SEO } from '../components/SEO';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { Skeleton } from '../components/Skeleton';
import { AcademicFilter, matchesAcademicSelection, resolveCycleId, useAcademicSelection } from '../components/AcademicFilter';
import { DocumentLink, useDocumentPreview } from '../components/DocumentLink';
import { DocumentThumbnail } from '../components/DocumentThumbnail';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { examService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { EXAM_CATEGORIES, isExamInCategory } from '../lib/examCategories';
import { getFiliereDotClass } from '../lib/filieres';
import { getAcademicCycle, getAcademicFiliere, getAcademicLevel, getFiliereIds } from '../data/academicConfig';
import { EXAM_SESSION_OPTIONS, type Exam, type ExamCategory } from '../admin/types';
import { getExamDocuments } from '../lib/examDocuments';
import { EXAM_SCOPE_OPTIONS, MOROCCO_REGIONS, getExamScope, getRegionName } from '../data/examRegions';

const EXAM_FORMATS = [
  { key: 'pdfUrl', label: 'PDF' },
  { key: 'wordUrl', label: 'Word' },
  { key: 'latexUrl', label: 'LaTeX' },
] as const;
const EXAM_FORMAT_BUTTON =
  'px-2.5 py-1.5 rounded-xl border border-border bg-surface text-xs font-bold text-text-primary hover:border-primary hover:text-primary transition-all';
const EXAM_FORMAT_EMPTY = 'px-2.5 py-1.5 rounded-xl border border-dashed border-border-light text-xs font-bold text-text-faint';

const ALL = 'tous';

const CATEGORY_ICONS: Record<ExamCategory, typeof FileText> = {
  national: Award,
  olympiade: Trophy,
  concours: Landmark,
};

interface ExamsPageProps {
  /** Rubrique affichée : examens nationaux (par défaut), olympiades ou préparation au concours. */
  category?: ExamCategory;
}

const ExamsPage = ({ category = 'national' }: ExamsPageProps) => {
  const config = EXAM_CATEGORIES[category];
  const CategoryIcon = CATEGORY_ICONS[category];
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrganizer, setSelectedOrganizer] = useState(ALL);
  const [error, setError] = useState('');
  const [selection, setSelection] = useAcademicSelection();
  const [searchParams, setSearchParams] = useSearchParams();
  // Rubrique Examens : nationaux ou régionaux, puis la région (gardés dans l'adresse : ?type=regional&region=souss-massa).
  const withScope = category === 'national';
  const typeParam = searchParams.get('type');
  const selectedScope = withScope && (typeParam === 'national' || typeParam === 'regional') ? typeParam : '';
  const regionParam = searchParams.get('region') || '';
  const selectedRegion = selectedScope === 'regional' && MOROCCO_REGIONS.some((region) => region.id === regionParam) ? regionParam : '';
  const setScope = (scope: string, region = '') => {
    const params = new URLSearchParams(searchParams);
    if (scope) params.set('type', scope);
    else params.delete('type');
    if (region) params.set('region', region);
    else params.delete('region');
    setSearchParams(params, { replace: true });
  };
  const preview = useDocumentPreview(category === 'national' ? 'examens' : category === 'olympiade' ? 'olympiades' : 'concours');

  useEffect(() => {
    setSelectedOrganizer(ALL);
    setSearchQuery('');
    void fetchExams();
  }, [category]);

  const fetchExams = async () => {
    setIsLoading(true);
    setError('');

    try {
      const examData = await cachedRead('exams:published', () => examService.getExams());
      setExams((examData || []).filter((exam) => isExamInCategory(exam, category)));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les sujets publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const sessionLabels = useMemo(() => new Map(EXAM_SESSION_OPTIONS.map((option) => [option.value, option.label])), []);

  // Filtres en cascade : national / régional et région, cycle, niveau, filière, puis concours et recherche.
  const examsInScope = exams.filter(
    (exam) =>
      (!selectedScope || getExamScope(exam) === selectedScope) && (!selectedRegion || exam.region === selectedRegion)
  );
  const examsInSelection = examsInScope.filter((exam) => matchesAcademicSelection(exam, selection));
  const scopeTitle = selectedScope
    ? `Examens ${selectedScope === 'national' ? 'nationaux' : 'régionaux'}${selectedRegion ? ` – ${getRegionName(selectedRegion)}` : ''}`
    : config.label;
  const organizerOptions = [
    ...new Set(examsInSelection.map((exam) => exam.organizer?.trim()).filter((value): value is string => Boolean(value))),
  ].sort((left, right) => left.localeCompare(right, 'fr'));
  const useOrganizerFilter = category !== 'national' && organizerOptions.length > 1;
  const searchValue = searchQuery.trim().toLowerCase();

  const filteredExams = examsInSelection
    .filter((exam) => {
      const matchesOrganizer = !useOrganizerFilter || selectedOrganizer === ALL || exam.organizer?.trim() === selectedOrganizer;
      if (!matchesOrganizer) return false;
      if (!searchValue) return true;
      const level = getAcademicLevel(exam.levelId);
      const cycle = getAcademicCycle(resolveCycleId(exam));
      const filiereLabels = getFiliereIds(exam).map((id) => getAcademicFiliere(id)?.name || '');
      return [exam.title, exam.description, exam.organizer, String(exam.year), cycle?.name, level?.name, ...filiereLabels]
        .join(' ')
        .toLowerCase()
        .includes(searchValue);
    })
    .sort((left, right) => (right.year || 0) - (left.year || 0) || left.title.localeCompare(right.title, 'fr'));

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedOrganizer(ALL);
    setSelection({ cycleId: '', levelId: '', filiereId: '' });
    if (withScope) setScope('');
  };
  const hasActiveFilter = searchValue !== '' || selection.cycleId !== '' || selectedOrganizer !== ALL || selectedScope !== '';

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO title={scopeTitle} description={config.seoDescription} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-secondary font-bold uppercase tracking-widest text-xs mb-4">
            <CategoryIcon className="w-4 h-4" />
            <span>{config.eyebrow}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{scopeTitle}</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">{config.description}</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder={config.searchPlaceholder}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-72 outline-none shadow-sm"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilter}
            className="px-5 py-3 bg-surface border border-border rounded-2xl text-sm font-bold hover:bg-surface-muted transition-all shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-default"
          >
            <RotateCcw className="w-4 h-4" />
            Réinitialiser
          </button>
        </div>
      </div>

      {!isLoading && !error && exams.length > 0 ? (
        <div className="space-y-4">
          {withScope ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Type d’examen</div>
                <SegmentedFilter
                  label="Type d’examen"
                  value={selectedScope || ALL}
                  onChange={(value) => setScope(value === ALL ? '' : value)}
                  options={[
                    { value: ALL, label: 'Tous', count: exams.length },
                    ...EXAM_SCOPE_OPTIONS.map((option) => {
                      const count = exams.filter((exam) => getExamScope(exam) === option.value).length;
                      return { value: option.value, label: option.plural, count, disabled: count === 0, hint: count === 0 ? 'Bientôt disponible' : undefined };
                    }),
                  ]}
                />
              </div>
              {selectedScope === 'regional' ? (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Région</div>
                  <SegmentedFilter
                    label="Région"
                    size="sm"
                    value={selectedRegion || ALL}
                    onChange={(value) => setScope('regional', value === ALL ? '' : value)}
                    options={[
                      { value: ALL, label: 'Toutes les régions' },
                      ...MOROCCO_REGIONS.map((region) => {
                        const count = exams.filter((exam) => getExamScope(exam) === 'regional' && exam.region === region.id).length;
                        return { value: region.id, label: region.name, count, disabled: count === 0, hint: count === 0 ? 'Bientôt disponible' : undefined };
                      }),
                    ]}
                  />
                </div>
              ) : null}
            </div>
          ) : null}
          <AcademicFilter items={examsInScope} selection={selection} onChange={setSelection} />
          {useOrganizerFilter ? (
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">{config.organizerLabel}</div>
              <SegmentedFilter
                label="Filtrer par concours"
                size="sm"
                value={selectedOrganizer}
                onChange={setSelectedOrganizer}
                options={[{ value: ALL, label: 'Tous' }, ...organizerOptions.map((organizer) => ({ value: organizer, label: organizer }))]}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" aria-busy="true" aria-label="Chargement">
          {[0, 1, 2].map((item) => (
            <Skeleton key={item} className="h-56 rounded-[32px]" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-error-soft rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <p className="text-text-secondary">{error}</p>
          <button onClick={() => void fetchExams()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : exams.length === 0 ? (
        <div className="py-16 px-6 text-center bg-surface rounded-[32px] border border-dashed border-border space-y-4">
          <div className="w-16 h-16 bg-secondary-soft text-secondary rounded-2xl flex items-center justify-center mx-auto">
            <CategoryIcon className="w-8 h-8" />
          </div>
          <p className="text-lg font-bold text-text-primary">{config.emptyMessage}</p>
          <p className="text-sm text-text-secondary">Revenez bientôt : les sujets et leurs corrigés sont en préparation.</p>
        </div>
      ) : filteredExams.length > 0 ? (
        <>
          <p className="text-sm font-bold text-text-tertiary">
            {filteredExams.length} sujet{filteredExams.length > 1 ? 's' : ''}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredExams.map((exam, index) => {
              const level = getAcademicLevel(exam.levelId);
              const cycle = getAcademicCycle(resolveCycleId(exam));
              const examFilieres = getFiliereIds(exam)
                .map((id) => getAcademicFiliere(id))
                .filter((filiere): filiere is NonNullable<typeof filiere> => Boolean(filiere));
              const badge = category === 'national' ? sessionLabels.get(exam.session) || exam.session : exam.organizer;

              return (
                <motion.article
                  key={exam.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(index, 8) * 0.04 }}
                  className="bg-surface p-6 rounded-[32px] border border-border hover:border-primary hover:shadow-lg transition-all flex flex-col"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="flex items-center gap-4">
                      {getDrivePreviewUrl(exam.fileUrl) ? (
                        <DocumentThumbnail
                          url={exam.fileUrl}
                          onOpen={() =>
                            preview.open({
                              title: exam.title,
                              subtitle: 'Sujet',
                              previewUrl: getDrivePreviewUrl(exam.fileUrl) as string,
                              downloadUrl: exam.fileUrl as string,
                            })
                          }
                        />
                      ) : null}
                      <div className="text-3xl font-bold text-text-primary leading-none">{exam.year}</div>
                    </div>
                    {badge ? (
                      <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-surface-strong text-text-secondary text-right">
                        {badge}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-lg font-bold text-text-primary leading-snug mb-2">{exam.title}</h3>
                  {withScope ? (
                    <div className="mb-2">
                      <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary">
                        {getExamScope(exam) === 'regional'
                          ? `Régional${exam.region ? ` · ${getRegionName(exam.region)}` : ''}`
                          : 'National'}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2 text-sm text-text-secondary mb-4">
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    {[cycle?.name, level?.name || exam.levelId].filter(Boolean).join(' • ') || 'Niveau non défini'}
                  </div>
                  {examFilieres.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {examFilieres.map((filiere) => (
                        <span
                          key={filiere.id}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-secondary"
                        >
                          <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${getFiliereDotClass(filiere.id)}`} />
                          {filiere.shortName || filiere.name}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  {/* Énoncé, Indications, Correction : chacun en PDF, Word (aperçu) et LaTeX. */}
                  <div className="mt-auto pt-5 border-t border-border-light space-y-2.5">
                    {getExamDocuments(exam).map((document) => (
                      <div key={document.part} className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                            document.part === 'corrige' ? 'text-success' : document.part === 'indications' ? 'text-info' : 'text-text-primary'
                          }`}
                        >
                          {document.part === 'corrige' ? <FileCheck2 className="w-4 h-4" /> : document.part === 'indications' ? <Lightbulb className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                          {document.label}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {EXAM_FORMATS.map((format) => {
                            const url = document[format.key];
                            const title = `${exam.title} – ${document.label}`;
                            if (!url) {
                              return (
                                <span key={format.key} aria-hidden="true" className={EXAM_FORMAT_EMPTY}>
                                  {format.label}
                                </span>
                              );
                            }
                            return format.key === 'latexUrl' ? (
                              <a
                                key={format.key}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${title} : télécharger en ${format.label}`}
                                className={EXAM_FORMAT_BUTTON}
                              >
                                {format.label}
                              </a>
                            ) : (
                              <DocumentLink
                                key={format.key}
                                url={url}
                                title={title}
                                format={format.key === 'pdfUrl' ? 'pdf' : 'word'}
                                onOpen={preview.open}
                                previewLabel={`${title} : aperçu en ${format.label}`}
                                downloadLabel={`${title} : télécharger en ${format.label}`}
                                className={EXAM_FORMAT_BUTTON}
                              >
                                {format.label}
                              </DocumentLink>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                    {getExamDocuments(exam).length === 0 ? (
                      <span className="text-xs text-text-tertiary">Documents bientôt disponibles</span>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">
            {selectedScope && !searchValue && !selection.cycleId
              ? `Les ${scopeTitle.charAt(0).toLowerCase()}${scopeTitle.slice(1)} seront bientôt disponibles.`
              : `Aucun ${config.itemLabel} trouvé pour votre recherche.`}
          </p>
        </div>
      )}

      {preview.element}
    </div>
  );
};

export default ExamsPage;
