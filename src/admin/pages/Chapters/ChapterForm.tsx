import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { curriculumService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import { getAcademicCycles, getAcademicLevels } from '../../../data/academicConfig';
import type { Chapter } from '../../types';

const cycles = getAcademicCycles();

const ChapterForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = React.useState<Omit<Chapter, 'id'>>({
    title: '',
    description: '',
    cycleId: cycles[0]?.id || '',
    levelId: getAcademicLevels(cycles[0]?.id)[0]?.id || '',
    order: 0,
    isActive: true,
  });
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) {
          return;
        }

        const chapter = await curriculumService.getChapter(id);
        if (!chapter) {
          setError('Chapitre introuvable.');
          return;
        }

        const allowedLevels = getAcademicLevels(chapter.cycleId);
        const fallbackLevelId = allowedLevels[0]?.id || '';

        setFormData({
          title: chapter.title || '',
          description: chapter.description || '',
          cycleId: chapter.cycleId || cycles[0]?.id || '',
          levelId: allowedLevels.some((level) => level.id === chapter.levelId) ? chapter.levelId : fallbackLevelId,
          order: chapter.order || 0,
          isActive: chapter.isActive ?? true,
          createdAt: chapter.createdAt,
          updatedAt: chapter.updatedAt,
        });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire chapitre.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = React.useMemo(() => getAcademicLevels(formData.cycleId), [formData.cycleId]);

  React.useEffect(() => {
    if (isFetching) {
      return;
    }

    if (!formData.cycleId && cycles[0]) {
      setFormData((current) => ({ ...current, cycleId: cycles[0].id }));
      return;
    }

    if (!filteredLevels.some((level) => level.id === formData.levelId)) {
      setFormData((current) => ({
        ...current,
        levelId: filteredLevels[0]?.id || '',
      }));
    }
  }, [filteredLevels, formData.cycleId, formData.levelId, isFetching]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setValidationError('');

    if (!formData.cycleId) {
      setValidationError('Sélectionne un cycle avant d’enregistrer le chapitre.');
      setIsSaving(false);
      return;
    }

    if (!formData.levelId) {
      setValidationError('Sélectionne un niveau avant d’enregistrer le chapitre.');
      setIsSaving(false);
      return;
    }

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
        <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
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
            className="p-2 hover:bg-surface-strong rounded-xl transition-all text-text-secondary hover:text-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{id ? 'Modifier le chapitre' : 'Nouveau chapitre'}</h1>
            <p className="text-text-secondary mt-1">Reliez le chapitre à son cycle et son niveau. Chaque chapitre regroupe ensuite des cours et des devoirs.</p>
          </div>
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Enregistrer
        </button>
      </div>

      {error ? <AdminErrorState message={error} /> : null}
      {validationError ? <AdminErrorState message={validationError} /> : null}

      <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Titre</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Cycle</label>
            <select
              value={formData.cycleId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  cycleId: event.target.value,
                  levelId: '',
                }))
              }
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              {cycles.map((cycle) => (
                <option key={cycle.id} value={cycle.id}>
                  {cycle.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Niveau</label>
            <select
              value={formData.levelId}
              onChange={(event) => setFormData((current) => ({ ...current, levelId: event.target.value }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              {filteredLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Ordre</label>
            <input
              type="number"
              value={formData.order}
              onChange={(event) => setFormData((current) => ({ ...current, order: Number(event.target.value) || 0 }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>
    </form>
  );
};

export default ChapterForm;
