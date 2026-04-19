import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight, Search, GraduationCap, Loader2, AlertCircle } from 'lucide-react';
import { SEO } from '../components/SEO';
import { curriculumService, cycleService, levelService } from '../lib/firestore';
import type { Chapter, Cycle, Level } from '../admin/types';

const LevelPage = () => {
  const { cycleId, levelId } = useParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (levelId) {
      void fetchChapters();
    }
  }, [levelId]);

  const fetchChapters = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cycleData, levelData, chapterData] = await Promise.all([
        cycleService.getCycles(),
        levelService.getLevels(),
        curriculumService.getChapters(levelId!),
      ]);

      const activeCycles = cycleData.filter((cycle) => cycle.isActive);
      const activeLevels = levelData.filter((level) => level.isActive);
      const currentLevel = activeLevels.find((level) => level.id === levelId);

      setCycles(activeCycles);
      setLevels(activeLevels);

      if (!currentLevel || currentLevel.cycleId !== cycleId || !activeCycles.some((cycle) => cycle.id === cycleId)) {
        setChapters([]);
        setError('Ce niveau n’est pas disponible publiquement.');
        return;
      }

      setChapters((chapterData || []).filter((chapter) => chapter.isActive !== false));
    } catch (error) {
      console.error('Error fetching chapters:', error);
      setError('Impossible de charger les chapitres de ce niveau.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredChapters = chapters.filter((chapter) => 
    chapter.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cycle = cycles.find((item) => item.id === cycleId);
  const level = levels.find((item) => item.id === levelId);
  const cycleName = cycle?.name || cycleId || '';
  const levelName = level?.name || levelId || '';

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO 
        title={`${levelName} - ${cycleName} | MathMaroc`}
        description={`Tous les chapitres de mathématiques pour la ${levelName} du ${cycleName} au Maroc.`}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
            <GraduationCap className="w-4 h-4" />
            <span>{cycleName}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{levelName}</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            Retrouvez tous les chapitres du programme officiel de mathématiques pour la {levelName}. 
            Chaque chapitre comprend des cours détaillés, des PDF, des vidéos et des devoirs.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="Rechercher un chapitre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Chapters Grid */}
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
          <button onClick={() => void fetchChapters()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredChapters.length > 0 ? (
            filteredChapters.map((chapter, i) => (
              <motion.div
                key={chapter.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-surface p-8 rounded-[32px] border border-border hover:border-primary transition-all group flex flex-col"
              >
                <div className="flex-grow">
                  <div className="w-12 h-12 bg-surface-strong rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-6 h-6 text-text-secondary" />
                  </div>
                  <h2 className="text-2xl font-bold text-text-primary mb-4 leading-tight">{chapter.title}</h2>
                  <p className="text-sm text-text-secondary line-clamp-2 mb-8 leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <div className="space-y-4 pt-6 border-t border-border-light">
                  <Link 
                    to={`/curriculum/${cycleId}/${levelId}/${chapter.id}`}
                    className="w-full py-4 bg-surface-muted text-text-primary rounded-2xl font-bold flex items-center justify-center gap-2 group/btn hover:bg-primary hover:text-white transition-all"
                  >
                    Explorer le chapitre <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-text-faint" />
              </div>
              <p className="text-text-secondary font-medium">Aucun chapitre trouvé pour ce niveau.</p>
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
