import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { curriculumService, cycleService, levelService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { Chapter, Cycle, Level } from '../../types';

const ChapterForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [formData, setFormData] = React.useState<Omit<Chapter, 'id'>>({
    title: '',
    description: '',
    cycleId: '',
    levelId: '',
    order: 0,
    isActive: true,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [cycleData, levelData] = await Promise.all([cycleService.getCycles(), levelService.getLevels()]);
        setCycles(cycleData);
        setLevels(levelData);

        if (id) {
          const chapter = await curriculumService.getChapter(id);
          if (!chapter) {
            setError('Chapitre introuvable.');
            return;
          }
          setFormData({
            title: chapter.title || '',
            description: chapter.description || '',
            cycleId: chapter.cycleId || '',
            levelId: chapter.levelId || '',
            order: chapter.order || 0,
            isActive: chapter.isActive ?? true,
            createdAt: chapter.createdAt,
            updatedAt: chapter.updatedAt,
          });
        } else {
          setFormData((current) => ({
            ...current,
            cycleId: cycleData[0]?.id || '',
            levelId: levelData[0]?.id || '',
          }));
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire chapitre.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = levels.filter((level) => !formData.cycleId || level.cycleId === formData.cycleId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');

    try {
      await curriculumService.saveChapter(id || null, formData);
      navigate('/admin/chapters');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du chapitre a échoué.');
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

  if (error && id && !formData.title) {
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/chapters')} />;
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
            <p className="text-zinc-500 mt-1">Reliez le chapitre à son cycle et son niveau.</p>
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
          <label className="text-sm font-bold text-zinc-900">Titre</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))}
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cycle</label>
            <select
              value={formData.cycleId}
              onChange={(event) => setFormData((current) => ({ ...current, cycleId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Niveau</label>
            <select
              value={formData.levelId}
              onChange={(event) => setFormData((current) => ({ ...current, levelId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              {filteredLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Ordre</label>
            <input
              type="number"
              value={formData.order}
              onChange={(event) => setFormData((current) => ({ ...current, order: Number(event.target.value) || 0 }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default ChapterForm;
