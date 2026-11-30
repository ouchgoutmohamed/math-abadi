import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Award, Download, FileText, Landmark, RotateCcw, Search, Trophy } from 'lucide-react';
import { SEO } from '../components/SEO';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { Skeleton } from '../components/Skeleton';
import { cycleService, examService, filiereService, levelService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { EXAM_CATEGORIES, isExamInCategory } from '../lib/examCategories';
import { getFiliereDotClass } from '../lib/filieres';
import { getFiliereIds } from '../data/academicConfig';
import { EXAM_SESSION_OPTIONS, type Cycle, type Exam, type ExamCategory, type Filiere, type Level } from '../admin/types';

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
  const [selectedLevelId, setSelectedLevelId] = useState(ALL);
  const [selectedFiliereId, setSelectedFiliereId] = useState(ALL);
  const [selectedOrganizer, setSelectedOrganizer] = useState(ALL);
  const [error, setError] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);

  useEffect(() => {
    setSelectedLevelId(ALL);
    setSelectedFiliereId(ALL);
    setSelectedOrganizer(ALL);
    setSearchQuery('');
    void fetchExams();
  }, [category]);

  const fetchExams = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [examData, cycleData, levelData, filiereData] = await Promise.all([
        cachedRead('exams:published', () => examService.getExams()),
        cycleService.getCycles(),
        levelService.getLevels(),
        filiereService.getFilieres(),
      ]);

      setExams((examData || []).filter((exam) => isExamInCategory(exam, category)));
      setCycles((cycleData || []).filter((cycle) => cycle.isActive));
      setLevels((levelData || []).filter((level) => level.isActive));
      setFilieres((filiereData || []).filter((filiere) => filiere.isActive));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les sujets publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const cycleMap = useMemo(() => new Map(cycles.map((cycle) => [cycle.id, cycle.name])), [cycles]);
  const levelMap = useMemo(() => new Map(levels.map((level) => [level.id, level])), [levels]);
  const filiereMap = useMemo(() => new Map(filieres.map((filiere) => [filiere.id, filiere])), [filieres]);
  const sessionLabels = useMemo(() => new Map(EXAM_SESSION_OPTIONS.map((option) => [option.value, option.label])), []);

  // Filtres en cascade : niveau, puis filière (ou concours), puis recherche.
  const levelOptions = levels
    .filter((level) => exams.some((exam) => exam.levelId === level.id))
    .sort((left, right) => (left.order || 0) - (right.order || 0));
  const examsOfLevel = exams.filter((exam) => selectedLevelId === ALL || exam.levelId === selectedLevelId);
  const filiereOptions = filieres
    .filter((filiere) => examsOfLevel.some((exam) => getFiliereIds(exam).includes(filiere.id)))
    .sort((left, right) => (left.order || 0) - (right.order || 0));
  const organizerOptions = [...new Set(examsOfLevel.map((exam) => exam.organizer?.trim()).filter((value): value is string => Boolean(value)))].sort(
    (left, right) => left.localeCompare(right, 'fr')
  );
  const useOrganizerFilter = category !== 'national' && organizerOptions.length > 1;

  const filteredExams = examsOfLevel
    .filter((exam) => {
      const level = levelMap.get(exam.levelId);
      const cycleLabel = cycleMap.get(exam.cycleId) || (level ? cycleMap.get(level.cycleId) : '') || '';
      const levelLabel = level?.name || exam.levelId || '';
      const examFiliereIds = getFiliereIds(exam);
      const filiereLabel = examFiliereIds.map((filiereId) => filiereMap.get(filiereId)?.name || '').join(', ');
      const matchesFiliere = useOrganizerFilter || selectedFiliereId === ALL || examFiliereIds.includes(selectedFiliereId);
      const matchesOrganizer = !useOrganizerFilter || selectedOrganizer === ALL || exam.organizer?.trim() === selectedOrganizer;
      const matchesSearch = [exam.title, exam.description, exam.organizer, String(exam.year), cycleLabel, levelLabel, filiereLabel]
        .join(' ')
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

      return matchesSearch && matchesFiliere && matchesOrganizer;
    })
    .sort((left, right) => (right.year || 0) - (left.year || 0) || left.title.localeCompare(right.title, 'fr'));

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedLevelId(ALL);
    setSelectedFiliereId(ALL);
    setSelectedOrganizer(ALL);
  };
  const hasActiveFilter = searchQuery !== '' || selectedLevelId !== ALL || selectedFiliereId !== ALL || selectedOrganizer !== ALL;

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
          {hasActiveFilter ? (
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-3 bg-surface border border-border rounded-2xl text-sm font-bold hover:bg-surface-muted transition-all shadow-sm inline-flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Réinitialiser
            </button>
          ) : null}
        </div>
      </div>

      {!isLoading && !error && exams.length > 0 && (levelOptions.length > 1 || filiereOptions.length > 0 || useOrganizerFilter) ? (
        <div className="space-y-3">
          {levelOptions.length > 1 ? (
            <SegmentedFilter
              label="Filtrer par niveau"
              value={selectedLevelId}
              onChange={(value) => {
                setSelectedLevelId(value);
                setSelectedFiliereId(ALL);
                setSelectedOrganizer(ALL);
              }}
              options={[
                { value: ALL, label: 'Tous les niveaux' },
                ...levelOptions.map((level) => ({
                  value: level.id,
                  label: level.name,
                  count: exams.filter((exam) => exam.levelId === level.id).length,
                })),
              ]}
            />
          ) : null}
          {useOrganizerFilter ? (
            <SegmentedFilter
              label="Filtrer par concours"
              size="sm"
              value={selectedOrganizer}
              onChange={setSelectedOrganizer}
              options={[{ value: ALL, label: 'Tous' }, ...organizerOptions.map((organizer) => ({ value: organizer, label: organizer }))]}
            />
          ) : filiereOptions.length > 0 ? (
            <SegmentedFilter
              label="Filtrer par filière"
              size="sm"
              value={selectedFiliereId}
              onChange={setSelectedFiliereId}
              options={[
                { value: ALL, label: 'Toutes les filières' },
                ...filiereOptions.map((filiere) => ({
                  value: filiere.id,
                  label: filiere.name,
                  dotClass: getFiliereDotClass(filiere.id),
                })),
              ]}
            />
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam, index) => {
            const level = levelMap.get(exam.levelId);
            const levelLabel = level?.name || exam.levelId || '';
            const examFilieres = getFiliereIds(exam)
              .map((filiereId) => filiereMap.get(filiereId))
              .filter((filiere): filiere is Filiere => Boolean(filiere));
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
                  <div className="text-3xl font-bold text-text-primary leading-none">{exam.year}</div>
                  {badge ? (
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-surface-strong text-text-secondary text-right">
                      {badge}
                    </span>
                  ) : null}
                </div>
                <h3 className="text-lg font-bold text-text-primary leading-snug mb-2">{exam.title}</h3>
                <div className="text-sm text-text-secondary mb-4">{levelLabel}</div>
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
                    <a
                      href={exam.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${exam.title} : télécharger le sujet`}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-bold text-white hover:bg-primary-hover transition-all"
                    >
                      <Download className="w-4 h-4" /> Sujet
                    </a>
                  ) : null}
                  {exam.correctionUrl ? (
                    <a
                      href={exam.correctionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${exam.title} : télécharger le corrigé`}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-border px-4 py-2.5 text-sm font-bold text-text-primary hover:border-primary hover:text-primary transition-all"
                    >
                      <Download className="w-4 h-4" /> Corrigé
                    </a>
                  ) : null}
                  {!exam.fileUrl && !exam.correctionUrl ? (
                    <span className="text-xs text-text-tertiary">Aucun PDF pour le moment</span>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">Aucun {config.itemLabel} trouvé pour votre recherche.</p>
        </div>
      )}
    </div>
  );
};

export default ExamsPage;
