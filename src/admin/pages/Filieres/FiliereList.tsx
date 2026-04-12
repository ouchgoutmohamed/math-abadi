import React, { useEffect, useState } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Layers,
  Loader2,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { filiereService } from '../../../lib/firestore';

const FiliereList = () => {
  const [filieres, setFilieres] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFilieres();
  }, []);

  const fetchFilieres = async () => {
    setIsLoading(true);
    try {
      const data = await filiereService.getFilieres();
      setFilieres(data || []);
    } catch (error) {
      console.error('Error fetching filieres:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette filière ?')) {
      try {
        await filiereService.deleteFiliere(id);
        setFilieres(filieres.filter(f => f.id !== id));
      } catch (error) {
        console.error('Error deleting filiere:', error);
      }
    }
  };

  const toggleStatus = async (filiere: any) => {
    try {
      const newStatus = !filiere.isActive;
      await filiereService.saveFiliere(filiere.id, { isActive: newStatus });
      setFilieres(filieres.map(f => f.id === filiere.id ? { ...f, isActive: newStatus } : f));
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Gestion des filières</h1>
          <p className="text-zinc-500 mt-1">Gérez les branches d'études pour le Lycée.</p>
        </div>
        <Link to="/admin/filieres/new" className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all">
          <Plus className="w-4 h-4" /> Ajouter une filière
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
            <p className="text-sm text-zinc-500 font-medium">Chargement des filières...</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Nom de la filière</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Niveaux associés</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filieres.length > 0 ? (
                filieres.map((filiere, i) => (
                  <motion.tr 
                    key={filiere.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="hover:bg-zinc-50 transition-all group"
                  >
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-zinc-400">#{filiere.order || 0}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-zinc-100 rounded-lg flex items-center justify-center shrink-0">
                          <Layers className="w-5 h-5 text-zinc-500" />
                        </div>
                        <div>
                          <span className="text-sm font-bold text-zinc-900">{filiere.name}</span>
                          {filiere.description && (
                            <p className="text-xs text-zinc-500 line-clamp-1">{filiere.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {filiere.levelIds?.map((levelId: string) => (
                          <span key={levelId} className="text-[10px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md">
                            {levelId}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => toggleStatus(filiere)}
                        className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                          filiere.isActive ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'
                        }`}
                      >
                        {filiere.isActive ? (
                          <><CheckCircle2 className="w-3 h-3" /> Active</>
                        ) : (
                          <><XCircle className="w-3 h-3" /> Inactive</>
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link 
                          to={`/admin/filieres/edit/${filiere.id}`}
                          className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" 
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button 
                          onClick={() => handleDelete(filiere.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" 
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-zinc-500 text-sm italic">
                    Aucune filière trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default FiliereList;
