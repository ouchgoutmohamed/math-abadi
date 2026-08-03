import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Search, FileText, ChevronRight, Download, GraduationCap, Loader2, AlertCircle } from 'lucide-react';
import { SEO } from '../components/SEO';
import { cycleService, exerciseService, filiereService, levelService } from '../lib/firestore';
import { getFiliereIds, getFiliereRequirement } from '../data/academicConfig';
import type { Cycle, Exercise, Filiere, Level } from '../admin/types';

const ExercisesPage = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCycleId, setSelectedCycleId] = useState('');
  const [selectedLevelId, setSelectedLevelId] = useState('');
  const [selectedFiliereId, setSelectedFiliereId] = useState('');
  const [error, setError] = useState('');
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [levels, setLevels] = useState<Level[]>([]);
  const [filieres, setFilieres] = useState<Filiere[]>([]);

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    setIsLoading(true);
    setError('');
    try {
      const [data, cycleData, levelData, filiereData] = await Promise.all([
        exerciseService.getExercises(),
        cycleService.getCycles(),
        levelService.getLevels(),
        filiereService.getFilieres(),
      ]);
      setExercises(data || []);
      setCycles((cycleData || []).filter((cycle) => cycle.isActive));
      setLevels((levelData || []).filter((level) => level.isActive));
      setFilieres((filiereData || []).filter((filiere) => filiere.isActive));
    } catch (error) {
      console.error('Error fetching exercises:', error);
      setError('Impossible de charger les devoirs publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const levelMap = new Map(levels.map((level) => [level.id, level]));
  const cycleMap = new Map(cycles.map((cycle) => [cycle.id, cycle]));
  const filiereMap = new Map(filieres.map((filiere) => [filiere.id, filiere]));

  const sortedCycles = [...cycles].sort((left, right) => (left.order || 0) - (right.order || 0));
  const levelOptions = (selectedCycleId ? levels.filter((level) => level.cycleId === selectedCycleId) : [])
    .sort((left, right) => (left.order || 0) - (right.order || 0));
  const showFiliereRow =
    !!selectedLevelId && getFiliereRequirement({ cycleId: selectedCycleId, levelId: selectedLevelId }) !== 'hidden';
  const filiereOptions = filieres
    .filter((filiere) => !selectedLevelId || filiere.levelIds.includes(selectedLevelId))
    .sort((left, right) => (left.order || 0) - (right.order || 0));

  const filteredExercises = exercises.filter((ex) => {
    const level = ex.levelId ? levelMap.get(ex.levelId) : undefined;
    const resolvedCycleId = ex.cycleId || level?.cycleId || '';
    const resolvedCycle = cycleMap.get(resolvedCycleId);
    const displayFiliere = getFiliereIds(ex)
      .map((filiereId) => filiereMap.get(filiereId)?.name || '')
      .filter(Boolean)
      .join(', ');
    const displayLevel = level?.name || ex.level || '';
    const displayCycle = resolvedCycle?.name || '';

    const searchableText = [
      ex.title,
      ex.description,
      displayLevel,
      displayCycle,
      displayFiliere,
      ex.difficulty,
    ]
      .join(' ')
      .toLowerCase();
    const matchesSearch = searchableText.includes(searchQuery.toLowerCase());

    const matchesCycle = !selectedCycleId || resolvedCycleId === selectedCycleId;
    const matchesLevel = !selectedLevelId || ex.levelId === selectedLevelId;
    const matchesFiliere = !selectedFiliereId || getFiliereIds(ex).includes(selectedFiliereId);

    return matchesSearch && matchesCycle && matchesLevel && matchesFiliere;
  });

  const handleCycleClick = (cycleId: string) => {
    setSelectedCycleId((current) => (current === cycleId ? '' : cycleId));
    setSelectedLevelId('');
    setSelectedFiliereId('');
  };

  const handleLevelClick = (levelId: string) => {
    setSelectedLevelId((current) => (current === levelId ? '' : levelId));
    setSelectedFiliereId('');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCycleId('');
    setSelectedLevelId('');
    setSelectedFiliereId('');
  };

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO 
        title="Devoirs de Mathématiques | MathMaroc"
        description="Banque de devoirs de mathématiques corrigés pour tous les niveaux du collège et du lycée au Maroc."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary">Devoirs Corrigés</h1>
          <p className="text-text-secondary mt-4 max-w-xl leading-relaxed">
            Retrouvez des devoirs rattachés aux cours et classés par niveau de difficulté.
            Chaque devoir est accompagné de son sujet et de son corrigé détaillé.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input 
              type="text" 
              placeholder="Rechercher un devoir..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 bg-surface border border-border rounded-2xl text-sm focus:ring-2 focus:ring-primary transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-surface border border-border rounded-2xl text-sm font-bold hover:bg-surface-muted transition-all shadow-sm"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Cycle → Niveau → Filière */}
      <div className="space-y-3">
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => handleCycleClick('')}
            className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
              !selectedCycleId
                ? 'bg-primary text-white'
                : 'bg-surface border border-border text-text-secondary hover:border-primary'
            }`}
          >
            Tous
          </button>
          {sortedCycles.map((cycle) => (
            <button
              key={cycle.id}
              onClick={() => handleCycleClick(cycle.id)}
              className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
                selectedCycleId === cycle.id
                  ? 'bg-primary text-white'
                  : 'bg-surface border border-border text-text-secondary hover:border-primary'
              }`}
            >
              {cycle.name}
            </button>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {selectedCycleId && levelOptions.length > 0 ? (
            <motion.div
              key="level-row"
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary shrink-0 pr-1">
                Niveau :
              </span>
              {levelOptions.map((level) => (
                <button
                  key={level.id}
                  onClick={() => handleLevelClick(level.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    selectedLevelId === level.id
                      ? 'bg-primary text-white'
                      : 'bg-surface border border-border text-text-secondary hover:border-primary'
                  }`}
                >
                  {level.name}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {showFiliereRow && filiereOptions.length > 0 ? (
            <motion.div
              key="filiere-row"
              initial={{ opacity: 0, y: -6, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-text-tertiary shrink-0 pr-1">
                Filière :
              </span>
              {filiereOptions.map((filiere) => (
                <button
                  key={filiere.id}
                  onClick={() => setSelectedFiliereId((current) => (current === filiere.id ? '' : filiere.id))}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    selectedFiliereId === filiere.id
                      ? 'bg-primary text-white'
                      : 'bg-surface border border-border text-text-secondary hover:border-primary'
                  }`}
                >
                  {filiere.name}
                </button>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Exercises Grid */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 text-text-primary animate-spin" />
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-error-soft rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-error" />
          </div>
          <p className="text-text-secondary">{error}</p>
          <button onClick={() => void fetchExercises()} className="text-text-primary font-bold underline">
            Réessayer
          </button>
        </div>
      ) : filteredExercises.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredExercises.map((ex, i) => (
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-surface p-6 rounded-[32px] border border-border hover:border-primary transition-all group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-surface-muted rounded-2xl flex items-center justify-center text-text-tertiary group-hover:bg-primary group-hover:text-white transition-all">
                  <FileText className="w-6 h-6" />
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  ex.difficulty === 'Débutant' ? 'bg-success-soft text-success' :
                  ex.difficulty === 'Intermédiaire' ? 'bg-info-soft text-info' :
                  ex.difficulty === 'Avancé' ? 'bg-accent-soft text-accent' : 'bg-error-soft text-error'
                }`}>
                  {ex.difficulty}
                </span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">{ex.title}</h3>
              <div className="flex items-center gap-2 text-xs font-bold text-text-tertiary mb-6">
                <GraduationCap className="w-3.5 h-3.5" />
                {(() => {
                  const level = ex.levelId ? levelMap.get(ex.levelId) : undefined;
                  const resolvedCycle = ex.cycleId
                    ? cycleMap.get(ex.cycleId)
                    : level?.cycleId
                      ? cycleMap.get(level.cycleId)
                      : undefined;
                  const levelLabel = level?.name || ex.level || 'Niveau non défini';
                  const cycleLabel = resolvedCycle?.name || '';
                  const filiereLabel = getFiliereIds(ex)
                    .map((filiereId) => filiereMap.get(filiereId)?.name || '')
                    .filter(Boolean)
                    .join(', ');
                  const parts = [cycleLabel, levelLabel, filiereLabel].filter(Boolean);
                  return parts.join(' • ');
                })()}
              </div>
              <div className="flex items-center justify-between pt-6 border-t border-border-light">
                <span className="text-xs font-bold text-text-tertiary">{ex.count || 0} exercices</span>
                {ex.fileUrl || ex.correctionUrl ? (
                  <div className="flex items-center gap-3">
                    {ex.fileUrl ? (
                      <a 
                        href={ex.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm font-bold text-text-primary hover:gap-2 transition-all"
                      >
                        Sujet <ChevronRight className="w-4 h-4" />
                      </a>
                    ) : null}
                    {ex.correctionUrl ? (
                      <a
                        href={ex.correctionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm font-bold text-text-secondary hover:text-primary transition-all"
                      >
                        Corrigé <Download className="w-4 h-4" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-xs font-bold text-text-tertiary">Aucun fichier publié</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-text-secondary italic">Aucun devoir trouvé pour votre recherche.</p>
        </div>
      )}
    </div>
  );
};

export default ExercisesPage;
