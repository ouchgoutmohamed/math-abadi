import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertCircle, BarChart, BookOpen, ChevronRight, Clock, GraduationCap, Loader2, Search } from 'lucide-react';
import { SEO } from '../components/SEO';
import { courseService, cycleService, levelService } from '../lib/firestore';
import { getAcademicFilieres, getFiliereLabel, matchesFiliere } from '../data/academicConfig';
import type { Course, Cycle, Level } from '../admin/types';

const LevelPage = () => {
  const { cycleId, levelId } = useParams();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const availableFilieres = useMemo(() => getAcademicFilieres(levelId).filter((filiere) => filiere.isActive), [levelId]);
  const selectedFiliere = useMemo(() => {
    const value = searchParams.get('filiere') || '';
    return availableFilieres.some((filiere) => filiere.id === value) ? value : '';
  }, [availableFilieres, searchParams]);

  useEffect(() => {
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
        courseService.getCourses({ levelId: levelId!, includeDrafts: false }),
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

  const filteredCourses = courses.filter((course) => {
    const matchesSelectedFiliere = matchesFiliere(course, selectedFiliere);
    const searchValue = [course.title, course.description, ...(course.tags || [])].join(' ').toLowerCase();
    const matchesSearch = searchValue.includes(searchQuery.toLowerCase());
    return matchesSelectedFiliere && matchesSearch;
  });

  const cycle = cycles.find((item) => item.id === cycleId);
  const level = levels.find((item) => item.id === levelId);
  const cycleName = cycle?.name || cycleId || '';
  const levelName = level?.name || levelId || '';
  const filiereLabel = getFiliereLabel(selectedFiliere);

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO
        title={`${levelName} - ${cycleName} | MathMaroc`}
        description={`Tous les cours de mathématiques pour la ${levelName} du ${cycleName} au Maroc.`}
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
            <GraduationCap className="w-4 h-4" />
            <span>{cycleName}</span>
            {filiereLabel ? <span>• {filiereLabel}</span> : null}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{levelName}</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            Retrouvez les cours publiés pour ce niveau, avec les ressources et devoirs rattachés directement à chaque cours.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Rechercher un cours..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
        </div>
      </div>

      {availableFilieres.length > 0 ? (
        <div className="flex flex-wrap gap-3">
          <Link
            to={`/curriculum/${cycleId}/${levelId}`}
            className={`px-4 py-2 rounded-2xl border text-sm font-bold transition-all ${
              selectedFiliere ? 'bg-surface border-border text-text-secondary hover:border-primary' : 'bg-primary border-primary text-white'
            }`}
          >
            Toutes les filières
          </Link>
          {availableFilieres.map((filiere) => (
            <Link
              key={filiere.id}
              to={`/curriculum/${cycleId}/${levelId}?filiere=${filiere.id}`}
              className={`px-4 py-2 rounded-2xl border text-sm font-bold transition-all ${
                selectedFiliere === filiere.id
                  ? 'bg-primary border-primary text-white'
                  : 'bg-surface border-border text-text-secondary hover:border-primary'
              }`}
            >
              {filiere.name}
            </Link>
          ))}
        </div>
      ) : null}

      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface p-8 rounded-[32px] border border-border hover:border-primary transition-all group flex flex-col"
              >
                <div className="flex-grow">
                  <div className="w-12 h-12 bg-surface-strong rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-6 h-6 text-text-secondary" />
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary mb-4 leading-tight">{course.title}</h2>
                  <p className="text-sm text-text-secondary line-clamp-3 mb-6 leading-relaxed">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs font-bold text-text-tertiary">
                    <span className="inline-flex items-center gap-1.5">
                      <BarChart className="w-3.5 h-3.5" />
                      {course.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {course.duration}
                    </span>
                  </div>
                </div>

                <div className="space-y-4 pt-6 mt-6 border-t border-border-light">
                  <Link
                    to={`/curriculum/${cycleId}/${levelId}/course/${course.id}${selectedFiliere ? `?filiere=${selectedFiliere}` : ''}`}
                    className="w-full py-4 bg-surface-muted text-text-primary rounded-2xl font-bold flex items-center justify-center gap-2 group/btn hover:bg-primary hover:text-white transition-all"
                  >
                    Ouvrir le cours <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-text-faint" />
              </div>
              <p className="text-text-secondary font-medium">Aucun cours trouvé pour ce niveau.</p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-text-primary font-bold underline"
                >
                  Effacer la recherche
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LevelPage;
