import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, BookOpen, ChevronRight, GraduationCap, Loader2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { cycleService, levelService } from '../lib/firestore';
import type { Cycle, Level } from '../admin/types';

function isCollegeCycle(cycle: Cycle) {
  const value = `${cycle.id} ${cycle.name}`.toLowerCase();
  return value.includes('college') || value.includes('collège');
}

const CurriculumPage = () => {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    void fetchProgramme();
  }, []);

  const fetchProgramme = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [cycleData, levelData] = await Promise.all([
        cycleService.getCycles(),
        levelService.getLevels(),
      ]);

      setCycles(cycleData.filter((cycle) => cycle.isActive));
      setLevels(levelData.filter((level) => level.isActive));
    } catch (error) {
      console.error('Error fetching curriculum:', error);
      setError('Impossible de charger le programme pour le moment.');
    } finally {
      setIsLoading(false);
    }
  };

  const groupedCycles = cycles
    .map((cycle) => ({
      ...cycle,
      levels: levels
        .filter((level) => level.cycleId === cycle.id)
        .sort((left, right) => (left.order || 0) - (right.order || 0)),
    }))
    .sort((left, right) => (left.order || 0) - (right.order || 0));

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO
        title="Programme | MathMaroc"
        description="Parcourez le programme marocain de mathématiques par cycle et par niveau, du collège au lycée."
      />

      <div>
        <div className="flex items-center gap-2 text-text-tertiary font-bold uppercase tracking-widest text-xs mb-4">
          <GraduationCap className="w-4 h-4" />
          <span>Programme officiel marocain</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary">Le programme, cycle par cycle</h1>
        <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
          Choisissez un cycle pour découvrir les niveaux disponibles, puis les cours publiés pour chacun d'eux.
        </p>
      </div>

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
          <button onClick={() => void fetchProgramme()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {groupedCycles.map((cycle) => (
            <div
              key={cycle.id}
              className="bg-surface p-8 rounded-[32px] border border-border shadow-sm hover:shadow-xl transition-all"
            >
              <div className="flex items-center gap-4 mb-8">
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                    isCollegeCycle(cycle) ? 'bg-primary' : 'bg-secondary'
                  }`}
                >
                  {isCollegeCycle(cycle) ? (
                    <GraduationCap className="text-white w-8 h-8" />
                  ) : (
                    <BookOpen className="text-white w-8 h-8" />
                  )}
                </div>
                <div>
                  <Link
                    to={`/curriculum/${cycle.id}`}
                    className="text-2xl font-bold text-text-primary hover:text-primary transition-colors"
                  >
                    {cycle.name}
                  </Link>
                  <p className="text-text-secondary text-sm">{cycle.description || 'Programme officiel marocain'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {cycle.levels.length > 0 ? (
                  cycle.levels.map((level) => (
                    <Link
                      key={level.id}
                      to={`/curriculum/${cycle.id}/${level.id}`}
                      className="flex items-center justify-between p-4 bg-surface-muted rounded-2xl hover:bg-primary hover:text-white transition-all group"
                    >
                      <span className="font-bold">{level.name}</span>
                      <ChevronRight className="w-5 h-5 text-text-faint group-hover:text-white transition-colors" />
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-text-tertiary">Aucun niveau disponible pour ce cycle.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CurriculumPage;
