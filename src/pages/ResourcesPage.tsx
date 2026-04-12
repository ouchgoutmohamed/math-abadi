import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Download, FileText, ExternalLink, Search, Database, Calculator, Book, Loader2 } from 'lucide-react';
import { SEO } from '../components/SEO';
import { resourceService } from '../lib/firestore';

const ResourcesPage = () => {
  const [resources, setResources] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setIsLoading(true);
    try {
      const data = await resourceService.getResources();
      setResources(data || []);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResources = resources.filter(res => 
    res.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12 space-y-16">
      <SEO 
        title="Ressources Mathématiques | MathMaroc"
        description="Bibliothèque de ressources gratuites : PDF, vidéos, examens nationaux et outils pour les mathématiques."
      />

      <div className="text-center max-w-3xl mx-auto space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold text-zinc-900">Bibliothèque de Ressources</h1>
        <p className="text-xl text-zinc-500 leading-relaxed">
          Tout ce dont vous avez besoin pour réussir vos études de mathématiques au Maroc, regroupé en un seul endroit.
        </p>
      </div>

      {/* Featured Resources Categories */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: 'Examens Nationaux', desc: 'Archives complètes du Baccalauréat marocain depuis 2010.', icon: Database, color: 'text-blue-500', bg: 'bg-blue-50' },
          { title: 'Outils de Calcul', desc: 'Calculatrices graphiques et solveurs d\'équations en ligne.', icon: Calculator, color: 'text-purple-500', bg: 'bg-purple-50' },
          { title: 'Fiches de Révision', desc: 'Résumés de cours condensés pour une révision rapide.', icon: Book, color: 'text-orange-500', bg: 'bg-orange-50' },
        ].map((res, i) => (
          <motion.div
            key={res.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-[40px] border border-zinc-200 shadow-sm hover:shadow-xl transition-all group"
          >
            <div className={`w-16 h-16 ${res.bg} ${res.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
              <res.icon className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-zinc-900 mb-4">{res.title}</h3>
            <p className="text-zinc-500 mb-8 leading-relaxed">{res.desc}</p>
            <button className="flex items-center gap-2 text-sm font-bold text-zinc-900 group-hover:gap-3 transition-all">
              Explorer <ExternalLink className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Resource List Section */}
      <div className="bg-white rounded-[48px] border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-8 md:p-12 border-b border-zinc-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <h2 className="text-3xl font-bold text-zinc-900">Derniers Documents</h2>
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Rechercher un document..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-zinc-50 border border-zinc-100 rounded-2xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
            />
          </div>
        </div>
        
        <div className="divide-y divide-zinc-50">
          {isLoading ? (
            <div className="p-20 flex justify-center">
              <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
            </div>
          ) : filteredResources.length > 0 ? (
            filteredResources.map((doc, i) => (
              <div key={doc.id} className="p-6 flex items-center justify-between hover:bg-zinc-50 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-400 group-hover:bg-zinc-900 group-hover:text-white transition-all">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-zinc-900">{doc.title}</div>
                    <div className="text-xs text-zinc-400 mt-1">
                      {doc.type || 'PDF'} • {doc.size || 'N/A'} • Ajouté {doc.createdAt?.toDate ? doc.createdAt.toDate().toLocaleDateString() : 'Récemment'}
                    </div>
                  </div>
                </div>
                {doc.fileUrl && (
                  <a 
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 hover:bg-zinc-200 rounded-xl transition-colors"
                  >
                    <Download className="w-5 h-5 text-zinc-500" />
                  </a>
                )}
              </div>
            ))
          ) : (
            <div className="p-20 text-center text-zinc-500 italic">
              Aucun document trouvé.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResourcesPage;
