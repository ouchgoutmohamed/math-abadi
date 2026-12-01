import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Award, FileCheck2, FileText, GraduationCap, Landmark, RotateCcw, Search, Trophy } from 'lucide-react';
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

  // Filtres en cascade : cycle, niveau, filière, puis concours (olympiades et concours) et recherche.
  const examsInSelection = exams.filter((exam) => matchesAcademicSelection(exam, selection));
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
  };
  const hasActiveFilter = searchValue !== '' || selection.cycleId !== '' || selectedOrganizer !== ALL;

  return (
    <div className="container mx-auto px-4 py-12 space-y-10">
      <SEO title={config.label} description={config.seoDescription} />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-secondary font-bold uppercase tracking-widest text-xs mb-4">
            <CategoryIcon className="w-4 h-4" />
            <span>{config.eyebrow}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{config.label}</h1>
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
          <AcademicFilter items={exams} selection={selection} onChange={setSelection} />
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

                  <div className="mt-auto pt-5 border-t border-border-light flex items-center gap-2">
                    {exam.fileUrl ? (
                      <DocumentLink
                        url={exam.fileUrl}
                        title={exam.title}
                        subtitle="Sujet"
                        onOpen={preview.open}
                        previewLabel={`${exam.title} : aperçu du sujet`}
                        downloadLabel={`${exam.title} : télécharger le sujet`}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-all"
                      >
                        <FileText className="w-4 h-4" /> Sujet
                      </DocumentLink>
                    ) : null}
                    {exam.correctionUrl ? (
                      <DocumentLink
                        url={exam.correctionUrl}
                        title={exam.title}
                        subtitle="Corrigé"
                        onOpen={preview.open}
                        previewLabel={`${exam.title} : aperçu du corrigé`}
                        downloadLabel={`${exam.title} : télécharger le corrigé`}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-border px-4 py-2.5 text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all"
                      >
                        <FileCheck2 className="w-4 h-4" /> Corrigé
                      </DocumentLink>
                    ) : null}
                    {!exam.fileUrl && !exam.correctionUrl ? (
                      <span className="text-xs text-text-tertiary">Aucun PDF pour le moment</span>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">Aucun {config.itemLabel} trouvé pour votre recherche.</p>
        </div>
      )}

      {preview.element}
    </div>
  );
};

export default ExamsPage;
