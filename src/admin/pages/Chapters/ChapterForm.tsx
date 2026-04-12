import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Loader2
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../../lib/firebase';
import { curriculumService } from '../../../lib/firestore';

const ChapterForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(!!id);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    cycleId: 'college',
    levelId: '3apic',
    order: 0
  });

  useEffect(() => {
    if (id) {
      fetchChapter();
    }
  }, [id]);

  const fetchChapter = async () => {
    try {
      const docRef = doc(db, 'chapters', id!);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setFormData(prev => ({ ...prev, ...docSnap.data() }));
      }
    } catch (error) {
      console.error('Error fetching chapter:', error);
    } finally {
      setIsFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await curriculumService.saveChapter(id || null, formData);
      navigate('/admin/chapters');
    } catch (error) {
      console.error('Error saving chapter:', error);
      alert('Erreur lors de l\'enregistrement du chapitre.');
    } finally {
      setIsLoading(false);
    }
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier le chapitre' : 'Nouveau chapitre'}</h1>
          </div>
        </div>
        <button 
          type="submit" 
          disabled={isLoading}
          className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900">Titre du chapitre</label>
          <input 
            type="text" 
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cycle</label>
            <select 
              value={formData.cycleId}
              onChange={(e) => setFormData({ ...formData, cycleId: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none"
            >
              <option value="college">Collège</option>
              <option value="lycee">Lycée</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Niveau</label>
            <select 
              value={formData.levelId}
              onChange={(e) => setFormData({ ...formData, levelId: e.target.value })}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none"
            >
              <option value="1apic">1ère année Collège</option>
              <option value="2apic">2ème année Collège</option>
              <option value="3apic">3ème année Collège</option>
              <option value="tc">Tronc Commun</option>
              <option value="1bac">1ère année Bac</option>
              <option value="2bac">2ème année Bac</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900">Ordre d'affichage</label>
          <input 
            type="number" 
            value={formData.order}
            onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none"
          />
        </div>
      </div>
    </form>
  );
};

export default ChapterForm;
