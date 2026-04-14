import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, FileText, ChevronRight, Download, GraduationCap, Loader2, AlertCircle } from 'lucide-react';
import { SEO } from '../components/SEO';
import { exerciseService } from '../lib/firestore';
import type { Exercise } from '../admin/types';

const ExercisesPage = () => {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tous');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchExercises();
  }, []);

  const fetchExercises = async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await exerciseService.getExercises();
      setExercises(data || []);
    } catch (error) {
      console.error('Error fetching exercises:', error);
      setError('Impossible de charger les exercices publiés.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredExercises = exercises.filter(ex => {
    const matchesSearch = ex.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         ex.level.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'Tous' || 
                           ex.level.toLowerCase().includes(activeCategory.toLowerCase());
    return matchesSearch && matchesCategory;
  });

  const categories = ['Tous', 'Collège', 'Lycée', 'Baccalauréat'];

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO 
        title="Exercices de Mathématiques | MathMaroc"
        description="Banque d'exercices de mathématiques corrigés pour tous les niveaux du collège et du lycée au Maroc."
      />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900">Exercices Corrigés</h1>
          <p className="text-zinc-500 mt-4 max-w-xl leading-relaxed">
            Pratiquez avec des milliers d'exercices classés par chapitre et par niveau de difficulté. 
            Chaque série d'exercices est accompagnée de sa solution détaillée.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Rechercher un exercice..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('Tous');
            }}
            className="flex items-center justify-center gap-2 px-6 py-3 bg-white border border-zinc-200 rounded-2xl text-sm font-bold hover:bg-zinc-50 transition-all shadow-sm"
          >
            <Filter className="w-4 h-4" />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Categories / Levels */}
      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {categories.map((cat) => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${
              activeCategory === cat 
                ? 'bg-zinc-900 text-white' 
                : 'bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Exercises Grid */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 text-zinc-900 animate-spin" />
        </div>
      ) : error ? (
        <div className="py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-zinc-500">{error}</p>
          <button onClick={() => void fetchExercises()} className="text-zinc-900 font-bold underline">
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
              className="bg-white p-6 rounded-[32px] border border-zinc-200 hover:border-zinc-900 transition-all group"
            >
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-zinc-400 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                  <FileText className="w-6 h-6" />
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  ex.difficulty === 'Débutant' ? 'bg-green-50 text-green-600' :
                  ex.difficulty === 'Intermédiaire' ? 'bg-blue-50 text-blue-600' :
                  ex.difficulty === 'Avancé' ? 'bg-orange-50 text-orange-600' : 'bg-red-50 text-red-600'
                }`}>
                  {ex.difficulty}
                </span>
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">{ex.title}</h3>
              <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 mb-6">
                <GraduationCap className="w-3.5 h-3.5" /> {ex.level}
              </div>
              <div className="flex items-center justify-between pt-6 border-t border-zinc-50">
                <span className="text-xs font-bold text-zinc-400">{ex.count || 0} exercices</span>
                {ex.fileUrl || ex.correctionUrl ? (
                  <div className="flex items-center gap-3">
                    {ex.fileUrl ? (
                      <a 
                        href={ex.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm font-bold text-zinc-900 hover:gap-2 transition-all"
                      >
                        Sujet <ChevronRight className="w-4 h-4" />
                      </a>
                    ) : null}
                    {ex.correctionUrl ? (
                      <a
                        href={ex.correctionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm font-bold text-zinc-500 hover:text-zinc-900 transition-all"
                      >
                        Corrigé <Download className="w-4 h-4" />
                      </a>
                    ) : null}
                  </div>
                ) : (
                  <span className="text-xs font-bold text-zinc-400">Aucun fichier publié</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="text-zinc-500 italic">Aucun exercice trouvé pour votre recherche.</p>
        </div>
      )}
    </div>
  );
};

export default ExercisesPage;
