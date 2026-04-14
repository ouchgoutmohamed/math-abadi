import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { cycleService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';

const CycleForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    order: 0,
    isActive: true,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(Boolean(id));
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (!id) {
      return;
    }

    const fetchCycle = async () => {
      try {
        const cycle = await cycleService.getCycle(id);
        if (!cycle) {
          setError('Cycle introuvable.');
          return;
        }

        setFormData({
          name: cycle.name || '',
          description: cycle.description || '',
          order: cycle.order || 0,
          isActive: cycle.isActive ?? true,
        });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger ce cycle.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchCycle();
  }, [id]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await cycleService.saveCycle(id || null, formData);
      navigate('/admin/cycles');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du cycle a échoué.');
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/cycles')} />;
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier le cycle' : 'Ajouter un cycle'}</h1>
            <p className="text-zinc-500 mt-1">Renseignez les informations générales du cycle.</p>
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Ordre</label>
            <input
              type="number"
              value={formData.order}
              onChange={(event) =>
                setFormData((current) => ({ ...current, order: Number(event.target.value) || 0 }))
              }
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
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CycleForm;
