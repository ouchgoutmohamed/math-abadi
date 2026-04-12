import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight, Search, Filter, FileText, Play, GraduationCap, Loader2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { curriculumService } from '../lib/firestore';

const LevelPage = () => {
  const { cycleId, levelId } = useParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [chapters, setChapters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock mapping for names since we don't have a cycle/level service yet for public
  const cycleNames: Record<string, string> = {
    college: 'Collège',
    lycee: 'Lycée'
  };
  
  const levelNames: Record<string, string> = {
    '1apic': '1ère année Collège',
    '2apic': '2ème année Collège',
    '3apic': '3ème année Collège',
    'tc': 'Tronc Commun',
    '1bac': '1ère année Bac',
    '2bac': '2ème année Bac'
  };

  useEffect(() => {
    if (levelId) {
      fetchChapters();
    }
  }, [levelId]);

  const fetchChapters = async () => {
    setIsLoading(true);
    try {
      const data = await curriculumService.getChapters(levelId!);
      setChapters(data || []);
    } catch (error) {
      console.error('Error fetching chapters:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredChapters = chapters.filter(chapter => 
    chapter.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cycleName = cycleId ? cycleNames[cycleId] || cycleId : '';
  const levelName = levelId ? levelNames[levelId] || levelId : '';

  return (
    <div className="container mx-auto px-4 py-12 space-y-12">
      <SEO 
        title={`${levelName} - ${cycleName} | MathMaroc`}
        description={`Tous les chapitres de mathématiques pour la ${levelName} du ${cycleName} au Maroc.`}
      />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-zinc-400 font-bold uppercase tracking-widest text-xs mb-4">
            <GraduationCap className="w-4 h-4" />
            <span>{cycleName}</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900">{levelName}</h1>
          <p className="text-zinc-500 mt-4 max-w-xl leading-relaxed">
            Retrouvez tous les chapitres du programme officiel de mathématiques pour la {levelName}. 
            Chaque chapitre comprend des cours détaillés, des PDF, des vidéos et des exercices.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Rechercher un chapitre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-3 bg-white border border-zinc-200 rounded-2xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all w-full sm:w-64 outline-none shadow-sm"
            />
          </div>
        </div>
      </div>

      {/* Chapters Grid */}
      {isLoading ? (
        <div className="py-20 flex justify-center">
          <Loader2 className="w-10 h-10 text-zinc-900 animate-spin" />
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
                className="bg-white p-8 rounded-[32px] border border-zinc-200 hover:border-zinc-900 transition-all group flex flex-col"
              >
                <div className="flex-grow">
                  <div className="w-12 h-12 bg-zinc-100 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <BookOpen className="w-6 h-6 text-zinc-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-zinc-900 mb-4 leading-tight">{chapter.title}</h2>
                  <p className="text-sm text-zinc-500 line-clamp-2 mb-8 leading-relaxed">
                    {chapter.description}
                  </p>
                </div>

                <div className="space-y-4 pt-6 border-t border-zinc-50">
                  <Link 
                    to={`/curriculum/${cycleId}/${levelId}/${chapter.id}`}
                    className="w-full py-4 bg-zinc-50 text-zinc-900 rounded-2xl font-bold flex items-center justify-center gap-2 group/btn hover:bg-zinc-900 hover:text-white transition-all"
                  >
                    Explorer le chapitre <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-zinc-100 rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8 text-zinc-300" />
              </div>
              <p className="text-zinc-500 font-medium">Aucun chapitre trouvé pour ce niveau.</p>
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-zinc-900 font-bold underline"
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
