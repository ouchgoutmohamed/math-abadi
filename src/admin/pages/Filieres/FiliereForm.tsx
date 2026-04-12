import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { filiereService } from '../../../lib/firestore';

const LEVELS = [
  { id: 'tc', name: 'Tronc Commun' },
  { id: '1bac', name: '1ère année Bac' },
  { id: '2bac', name: '2ème année Bac' }
];

const FiliereForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(!!id);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    levelIds: [] as string[],
    isActive: true,
    order: 0
  });

  useEffect(() => {
    if (id) {
      fetchFiliere();
    }
  }, [id]);

  const fetchFiliere = async () => {
    try {
      const data = await filiereService.getFiliere(id!) as any;
      if (data) {
        setFormData({
          name: data.name || '',
          description: data.description || '',
          levelIds: data.levelIds || [],
          isActive: data.isActive ?? true,
          order: data.order || 0
        });
      }
    } catch (error) {
      console.error('Error fetching filiere:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.levelIds.length === 0) {
      alert('Veuillez sélectionner au moins un niveau.');
      return;
    }

    setIsLoading(true);
    try {
      // Validation: Unique name
      const allFilieres = await filiereService.getFilieres() as any[];
      const duplicate = allFilieres.find(f => 
        f.name.toLowerCase().trim() === formData.name.toLowerCase().trim() && f.id !== id
      );

      if (duplicate) {
        alert('Une filière avec ce nom existe déjà.');
        setIsLoading(false);
        return;
      }

      await filiereService.saveFiliere(id || null, formData);
      navigate('/admin/filieres');
    } catch (error) {
      console.error('Error saving filiere:', error);
      alert('Erreur lors de l\'enregistrement de la filière.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLevel = (levelId: string) => {
    setFormData(prev => ({
      ...prev,
      levelIds: prev.levelIds.includes(levelId)
        ? prev.levelIds.filter(id => id !== levelId)
        : [...prev.levelIds, levelId]
    }));
  };

  if (isFetching) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-zinc-100 rounded-xl transition-all text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier la filière' : 'Ajouter une filière'}</h1>
            <div className="flex items-center gap-2 text-sm text-zinc-500 mt-1">
              <Link to="/admin" className="hover:text-zinc-900">Admin</Link>
              <span>/</span>
              <Link to="/admin/filieres" className="hover:text-zinc-900">Filières</Link>
              <span>/</span>
              <span className="text-zinc-900 font-medium">{id ? 'Modifier' : 'Nouveau'}</span>
            </div>
          </div>
        </div>
        <button 
          type="submit" 
          disabled={isLoading}
          className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Nom de la filière</label>
            <input 
              type="text" 
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Sciences Mathématiques" 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Description</label>
            <textarea 
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description de la filière..." 
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none resize-none"
            ></textarea>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-bold text-zinc-900">Niveaux associés</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {LEVELS.map(level => (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => toggleLevel(level.id)}
                  className={cn(
                    "p-4 rounded-2xl border text-sm font-bold transition-all text-center",
                    formData.levelIds.includes(level.id)
                      ? "bg-zinc-900 border-zinc-900 text-white shadow-lg shadow-zinc-900/10"
                      : "bg-zinc-50 border-zinc-100 text-zinc-500 hover:border-zinc-200"
                  )}
                >
                  {level.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-zinc-100">
            <label className="text-sm font-bold text-zinc-900">Statut de la filière</label>
            <div className="flex gap-4">
              <button 
                type="button"
                onClick={() => setFormData({ ...formData, isActive: true })}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border transition-all",
                  formData.isActive ? "bg-green-50 border-green-200 text-green-700" : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200"
                )}
              >
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-bold">Active</span>
              </button>

              <button 
                type="button"
                onClick={() => setFormData({ ...formData, isActive: false })}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 p-3 rounded-xl border transition-all",
                  !formData.isActive ? "bg-red-50 border-red-200 text-red-700" : "bg-white border-zinc-100 text-zinc-500 hover:border-zinc-200"
                )}
              >
                <AlertCircle className="w-5 h-5" />
                <span className="text-sm font-bold">Inactive</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Ordre d'affichage</label>
            <input 
              type="number" 
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default FiliereForm;
