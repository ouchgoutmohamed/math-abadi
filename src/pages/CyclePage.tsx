import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BookOpen, ChevronRight, GraduationCap, Loader2, Search } from 'lucide-react';
import { SEO } from '../components/SEO';
import { cycleService, levelService } from '../lib/firestore';
import type { Cycle, Level } from '../admin/types';
import { lessonPath, levelPath as sectionPath } from '../lib/seoRoutes';

const CyclePage = () => {
  const { cycleId } = useParams();
  const [cycle, setCycle] = useState<Cycle | null>(null);
  const [levels, setLevels] = useState<Level[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cycleId) {
      void fetchCycle();
    }
  }, [cycleId]);

  const fetchCycle = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cycleData, levelData] = await Promise.all([
        cycleService.getCycles(),
        levelService.getLevels(cycleId),
      ]);

      const activeCycles = cycleData.filter((item) => item.isActive);
      const currentCycle = activeCycles.find((item) => item.id === cycleId);

      if (!currentCycle) {
        setCycle(null);
        setLevels([]);
        setError('Ce cycle n’est pas disponible publiquement.');
        return;
      }

      setCycle(currentCycle);
      setLevels(
        levelData
          .filter((level) => level.isActive)
          .sort((left, right) => (left.order || 0) - (right.order || 0))
      );
    } catch (error) {
      console.error('Error fetching cycle:', error);
      setError('Impossible de charger ce cycle pour le moment.');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
      </div>
    );
  }

  if (!cycle) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
          <Search className="w-8 h-8 text-text-faint" />
        </div>
        <p className="text-text-secondary font-medium">{error || 'Cycle non trouvé.'}</p>
        <Link to="/curriculum" className="text-text-primary font-bold underline">
          Retour au programme
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO
        title={cycle.name}
        description={`Tous les niveaux disponibles pour ${cycle.name} au Maroc.`}
      />

      <div>
        <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
          <GraduationCap className="w-4 h-4" />
          <span>Programme officiel marocain</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary">{cycle.name}</h1>
        <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
          {cycle.description || 'Choisissez un niveau pour voir les cours publiés.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {levels.length > 0 ? (
          levels.map((level) => (
            <Link
              key={level.id}
              to={sectionPath(level.id)}
              className="bg-surface p-8 rounded-[32px] border border-border hover:border-primary transition-all group flex items-start justify-between gap-4"
            >
              <div>
                <div className="w-12 h-12 bg-surface-strong rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6 text-text-secondary" />
                </div>
                <h2 className="text-xl font-bold text-text-primary">{level.name}</h2>
                {level.description ? (
                  <p className="text-sm text-text-secondary mt-2 leading-relaxed">{level.description}</p>
                ) : null}
              </div>
              <ChevronRight className="w-5 h-5 text-text-faint group-hover:text-primary transition-colors shrink-0 mt-2" />
            </Link>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-4">
            <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
              <Search className="w-8 h-8 text-text-faint" />
            </div>
            <p className="text-text-secondary font-medium">Aucun niveau disponible pour ce cycle.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CyclePage;
