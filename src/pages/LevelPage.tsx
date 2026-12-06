import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, BookOpen, ChevronRight, GraduationCap, Search, X } from 'lucide-react';
import { SEO } from '../components/SEO';
import { SegmentedFilter } from '../components/SegmentedFilter';
import { Skeleton } from '../components/Skeleton';
import { courseService, cycleService, levelService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { getAcademicFilieres, getFiliereIds } from '../data/academicConfig';
import { ALL_FILIERES, getFiliereDotClass, readRememberedFiliere, rememberFiliere } from '../lib/filieres';
import { getChapterNumber, getLessonSummary, sortLessons } from '../lib/lessons';
import { cn } from '../lib/utils';
import { getSectionLabel, lessonPath, levelPath as sectionPath } from '../lib/seoRoutes';
import type { Course, Cycle, Filiere, Level } from '../admin/types';

function LessonList({ lessons, linkFor }: { lessons: Course[]; linkFor: (course: Course) => string }) {
  return (
    <ol className="grid gap-3">
      {lessons.map((course, index) => {
        const chapter = getChapterNumber(course);
        const summary = getLessonSummary(course);
        return (
          <motion.li
            key={course.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index, 10) * 0.03 }}
          >
            <Link
              to={linkFor(course)}
              className="group flex items-center gap-4 rounded-3xl border border-border bg-surface p-4 md:p-5 hover:border-primary hover:shadow-md transition-all"
            >
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary-soft text-primary group-hover:bg-primary group-hover:text-white transition-colors"
              >
                {chapter !== null ? (
                  <>
                    <span className="text-[10px] font-bold uppercase leading-none">Ch.</span>
                    <span className="text-xl font-bold leading-tight">{chapter}</span>
                  </>
                ) : (
                  <BookOpen className="h-6 w-6" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                {chapter !== null ? <span className="sr-only">Chapitre {chapter} : </span> : null}
                <span className="block text-lg font-bold leading-snug text-text-primary group-hover:text-primary transition-colors">
                  {course.title}
                </span>
                {summary.text ? (
                  <span className="mt-1 block text-sm leading-relaxed text-text-secondary line-clamp-2">
                    {summary.isProgramme ? <span className="font-semibold text-text-tertiary">Au programme : </span> : null}
                    {summary.text}
                  </span>
                ) : null}
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-text-faint group-hover:translate-x-1 group-hover:text-primary transition-all" />
            </Link>
          </motion.li>
        );
      })}
    </ol>
  );
}

interface LevelPageProps {
  /** Adresse lisible (/tronc-commun, /2eme-bac-sm) : niveau et filière viennent de l'adresse. */
  cycleId?: string;
  levelId?: string;
  sectionFiliere?: string;
}

const LevelPage = ({ cycleId: cycleProp, levelId: levelProp, sectionFiliere = '' }: LevelPageProps = {}) => {
  const params = useParams();
  const cycleId = cycleProp ?? params.cycleId;
  const levelId = levelProp ?? params.levelId;
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const filieres = useMemo(
    () =>
      getAcademicFilieres(levelId)
        .filter((filiere) => filiere.isActive)
        .sort((left, right) => (left.order || 0) - (right.order || 0)),
    [levelId]
  );
  const hasFilieres = filieres.length > 0;
  const filiereParam = searchParams.get('filiere') || sectionFiliere;
  const selectedFiliere = filieres.some((filiere) => filiere.id === filiereParam) ? filiereParam : '';
  const showAllFilieres = hasFilieres && !selectedFiliere;

  // Entrée fluide : on retrouve directement la filière choisie lors de la dernière visite.
  useEffect(() => {
    if (!hasFilieres || filiereParam) return;
    const remembered = readRememberedFiliere(levelId);
    if (remembered && remembered !== ALL_FILIERES && filieres.some((filiere) => filiere.id === remembered)) {
      setSearchParams({ filiere: remembered }, { replace: true });
    }
  }, [levelId, hasFilieres, filiereParam]);

  useEffect(() => {
    if (hasFilieres && filiereParam && (selectedFiliere || filiereParam === ALL_FILIERES)) {
      rememberFiliere(levelId, filiereParam);
    }
  }, [levelId, hasFilieres, filiereParam, selectedFiliere]);

  useEffect(() => {
    setSearchQuery('');
    if (levelId) {
      void fetchCourses();
    }
  }, [cycleId, levelId]);

  const fetchCourses = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cycleData, levelData, courseData] = await Promise.all([
        cycleService.getCycles(),
        levelService.getLevels(),
        cachedRead(`courses:level:${levelId}`, () => courseService.getCourses({ levelId: levelId!, includeDrafts: false })),
      ]);

      const activeCycles = cycleData.filter((cycle) => cycle.isActive);
      const activeLevels = levelData.filter((level) => level.isActive);
      const currentLevel = activeLevels.find((level) => level.id === levelId);

      setCycles(activeCycles);
      setLevels(activeLevels);

      if (!currentLevel || currentLevel.cycleId !== cycleId || !activeCycles.some((cycle) => cycle.id === cycleId)) {
        setCourses([]);
        setError('Ce niveau n’est pas disponible publiquement.');
        return;
      }

      setCourses((courseData || []).filter((course) => course.cycleId === cycleId && course.levelId === levelId));
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Impossible de charger les cours de ce niveau.');
    } finally {
      setIsLoading(false);
    }
  };

  const lessons = useMemo(() => sortLessons(courses), [courses]);
  const searchValue = searchQuery.trim().toLowerCase();
  const matchesSearch = (course: Course) =>
    !searchValue ||
    [course.title, course.description, ...(course.keywords || []), ...(course.tags || [])]
      .join(' ')
      .toLowerCase()
      .includes(searchValue);
  const countByFiliere = (filiereId: string) => lessons.filter((course) => getFiliereIds(course).includes(filiereId)).length;

  const cycle = cycles.find((item) => item.id === cycleId);
  const level = levels.find((item) => item.id === levelId);
  const cycleName = cycle?.name || cycleId || '';
  const levelName = level?.name || levelId || '';
  const siblingLevels = levels
    .filter((item) => item.cycleId === cycleId)
    .sort((left, right) => (left.order || 0) - (right.order || 0));
  const selectedFiliereData = filieres.find((filiere) => filiere.id === selectedFiliere);
  const levelPath = sectionPath(levelId || '');
  const linkFor = (_filiereId?: string) => (course: Course) => lessonPath(course);

  // Toutes les filières : une section par filière, pour ne pas mélanger les leçons homonymes.
  const groups: Array<{ filiere: Filiere | null; lessons: Course[] }> = showAllFilieres
    ? [
        ...filieres.map((filiere) => ({
          filiere,
          lessons: lessons.filter((course) => getFiliereIds(course).includes(filiere.id) && matchesSearch(course)),
        })),
        {
          filiere: null,
          lessons: lessons.filter(
            (course) => !getFiliereIds(course).some((id) => filieres.some((filiere) => filiere.id === id)) && matchesSearch(course)
          ),
        },
      ].filter((group) => group.lessons.length > 0)
    : [
        {
          filiere: selectedFiliereData || null,
          lessons: lessons.filter(
            (course) => (!selectedFiliere || getFiliereIds(course).includes(selectedFiliere)) && matchesSearch(course)
          ),
        },
      ];
  const visibleCount = groups.reduce((total, group) => total + group.lessons.length, 0);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-8">
      <SEO
        title={`Mathématiques ${getSectionLabel({ levelId: levelId || '', filiereId: selectedFiliere })}`}
        description={`Les leçons de mathématiques de ${levelName}${selectedFiliereData ? ` (${selectedFiliereData.name})` : ''}, dans l’ordre du programme marocain.`}
      />

      {siblingLevels.length > 1 ? (
        <div className="overflow-x-auto -mx-4 px-4 pb-1">
          <SegmentedFilter
            label="Changer de niveau"
            size="sm"
            value={levelId || ''}
            className="flex-nowrap"
            options={siblingLevels.map((item) => ({
              value: item.id,
              label: item.name,
              to: sectionPath(item.id),
            }))}
          />
        </div>
      ) : null}

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
            <GraduationCap className="w-4 h-4" />
            <span>{cycleName}</span>
            {selectedFiliereData ? <span>• {selectedFiliereData.name}</span> : null}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{levelName}</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            {hasFilieres
              ? 'Choisis ta filière : les leçons s’affichent dans l’ordre du programme.'
              : 'Les leçons de l’année, dans l’ordre du programme.'}
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="search"
            placeholder="Rechercher une leçon..."
            aria-label="Rechercher une leçon"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full md:w-72 outline-none shadow-sm"
          />
        </div>
      </div>

      {hasFilieres ? (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Filière</div>
          <SegmentedFilter
            label="Filière"
            value={selectedFiliere || ALL_FILIERES}
            options={[
              { value: ALL_FILIERES, label: 'Toutes', to: `${levelPath}?filiere=${ALL_FILIERES}` },
              ...filieres.map((filiere) => {
                const count = countByFiliere(filiere.id);
                const isEmpty = !isLoading && count === 0;
                return {
                  value: filiere.id,
                  label: filiere.name,
                  dotClass: getFiliereDotClass(filiere.id),
                  count: isLoading ? undefined : count,
                  disabled: isEmpty,
                  hint: isEmpty ? 'Leçons bientôt disponibles' : undefined,
                  to: sectionPath(levelId || '', filiere.id),
                };
              }),
            ]}
          />
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-3" aria-busy="true" aria-label="Chargement des leçons">
          {[0, 1, 2, 3, 4].map((item) => (
            <Skeleton key={item} className="h-24 rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-error-soft rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <p className="text-text-secondary font-medium">{error}</p>
          <button onClick={() => void fetchCourses()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : visibleCount > 0 ? (
        <div className="space-y-10">
          {groups.map((group) => (
            <section key={group.filiere?.id || 'autres'} aria-label={group.filiere?.name || 'Leçons'} className="space-y-4">
              {showAllFilieres ? (
                <div className="flex items-center justify-between gap-4">
                  <h2 className="flex items-center gap-2 text-xl font-bold text-text-primary">
                    <span aria-hidden="true" className={cn('w-2.5 h-2.5 rounded-full', group.filiere ? getFiliereDotClass(group.filiere.id) : 'bg-text-faint')} />
                    {group.filiere?.name || 'Autres leçons'}
                  </h2>
                  {group.filiere ? (
                    <Link
                      to={sectionPath(levelId || '', group.filiere.id)}
                      className="text-sm font-bold text-text-tertiary hover:text-primary transition-colors inline-flex items-center gap-1"
                    >
                      Choisir cette filière <ChevronRight className="w-4 h-4" />
                    </Link>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm font-bold text-text-tertiary">
                  {group.lessons.length} leçon{group.lessons.length > 1 ? 's' : ''}
                  {searchValue ? ` pour « ${searchQuery.trim()} »` : ''}
                </p>
              )}
              <LessonList lessons={group.lessons} linkFor={linkFor(group.filiere?.id || selectedFiliere || undefined)} />
            </section>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-4 bg-surface rounded-[32px] border border-dashed border-border">
          <div className="w-16 h-16 bg-surface-strong rounded-2xl flex items-center justify-center mx-auto">
            {searchValue ? <Search className="w-7 h-7 text-text-faint" /> : <BookOpen className="w-7 h-7 text-text-faint" />}
          </div>
          <p className="text-text-secondary font-medium">
            {searchValue
              ? `Aucune leçon ne correspond à « ${searchQuery.trim()} ».`
              : selectedFiliereData
                ? `Les leçons de ${selectedFiliereData.name} seront bientôt disponibles.`
                : 'Les leçons de ce niveau seront bientôt disponibles.'}
          </p>
          {searchValue ? (
            <button
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-2 text-text-primary font-bold underline"
            >
              <X className="w-4 h-4" /> Effacer la recherche
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default LevelPage;
