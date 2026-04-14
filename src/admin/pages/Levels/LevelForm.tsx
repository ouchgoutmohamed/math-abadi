import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { cycleService, levelService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import { MOROCCO_LEVEL_OPTIONS } from '../../types';
import type { Cycle } from '../../types';

const LevelForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [formData, setFormData] = React.useState({
    name: '',
    description: '',
    cycleId: '',
    order: 0,
    isActive: true,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');

  const selectedCycle = cycles.find((cycle) => cycle.id === formData.cycleId);
  const levelOptions = selectedCycle ? MOROCCO_LEVEL_OPTIONS[selectedCycle.id] || [] : [];

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const cyclesData = await cycleService.getCycles();
        setCycles(cyclesData);

        if (id) {
          const level = await levelService.getLevel(id);
          if (!level) {
            setError('Niveau introuvable.');
            return;
          }

          setFormData({
            name: level.name || '',
            description: level.description || '',
            cycleId: level.cycleId || '',
            order: level.order || 0,
            isActive: level.isActive ?? true,
          });
        } else {
          setFormData((current) => ({ ...current, cycleId: cyclesData[0]?.id || '' }));
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger les données du formulaire.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  React.useEffect(() => {
    if (!formData.cycleId && cycles[0]) {
      setFormData((current) => ({ ...current, cycleId: cycles[0].id, name: '' }));
    }
  }, [cycles, formData.cycleId]);

  React.useEffect(() => {
    if (levelOptions.length === 0) {
      return;
    }

    if (!levelOptions.some((option) => option.label === formData.name)) {
      setFormData((current) => ({ ...current, name: levelOptions[0].label }));
    }
  }, [levelOptions, formData.name]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await levelService.saveLevel(id || null, formData);
      navigate('/admin/levels');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du niveau a échoué.');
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/levels')} />;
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier le niveau' : 'Ajouter un niveau'}</h1>
            <p className="text-zinc-500 mt-1">Reliez ce niveau à un cycle pour structurer les chapitres.</p>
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
          <select
            required
            value={formData.name}
            onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
            <option value="">Choisir un niveau marocain</option>
            {levelOptions.map((option) => (
              <option key={option.value} value={option.label}>
                {option.label}
              </option>
            ))}
          </select>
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cycle</label>
            <select
              required
              value={formData.cycleId}
              onChange={(event) => setFormData((current) => ({ ...current, cycleId: event.target.value, name: '' }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="">Choisir un cycle</option>
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name}
                </option>
              ))}
            </select>
          </div>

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

export default LevelForm;
