import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { cn } from '@/src/lib/utils';
import { AdminErrorState } from '../../components/AdminStates';
import { filiereService, levelService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { Filiere, Level } from '../../types';

const FiliereForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [formData, setFormData] = React.useState<Omit<Filiere, 'id'>>({
    name: '',
    description: '',
    levelIds: [],
    isActive: true,
    order: 0,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const levelData = await levelService.getLevels();
        setLevels(levelData);

        if (id) {
          const filiere = await filiereService.getFiliere(id);
          if (!filiere) {
            setError('Filière introuvable.');
            return;
          }
          setFormData({
            name: filiere.name || '',
            description: filiere.description || '',
            levelIds: filiere.levelIds || [],
            isActive: filiere.isActive ?? true,
            order: filiere.order || 0,
            createdAt: filiere.createdAt,
            updatedAt: filiere.updatedAt,
          });
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire filière.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const toggleLevel = (levelId: string) => {
    setFormData((current) => ({
      ...current,
      levelIds: current.levelIds.includes(levelId)
        ? current.levelIds.filter((item) => item !== levelId)
        : [...current.levelIds, levelId],
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (formData.levelIds.length === 0) {
      setError('Sélectionnez au moins un niveau.');
      return;
    }

    setIsSaving(true);
    setError('');

    try {
      await filiereService.saveFiliere(id || null, formData);
      navigate('/admin/filieres');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de la filière a échoué.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-[320px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  if (error && id && !formData.name) {
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/filieres')} />;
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
            <p className="text-zinc-500 mt-1">Associez cette filière aux niveaux concernés.</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </div>

      {error ? <AdminErrorState message={error} /> : null}

      <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900">Nom</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="space-y-4">
          <label className="text-sm font-bold text-zinc-900">Niveaux associés</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {levels.map((level) => (
              <button
                key={level.id}
                type="button"
                onClick={() => toggleLevel(level.id)}
                className={cn(
                  'p-4 rounded-2xl border text-sm font-bold transition-all text-center',
                  formData.levelIds.includes(level.id)
                    ? 'bg-zinc-900 border-zinc-900 text-white'
                    : 'bg-zinc-50 border-zinc-100 text-zinc-500 hover:border-zinc-200'
                )}
              >
                {level.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Ordre</label>
            <input
              type="number"
              value={formData.order}
              onChange={(event) => setFormData((current) => ({ ...current, order: Number(event.target.value) || 0 }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Statut</label>
            <select
              value={String(formData.isActive)}
              onChange={(event) =>
                setFormData((current) => ({ ...current, isActive: event.target.value === 'true' }))
              }
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>
      </div>
    </form>
  );
};

export default FiliereForm;
