import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { curriculumService, exerciseService } from '../../../lib/firestore';
import { DIFFICULTY_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevels,
  getFiliereRequirement,
  getLevelLabel,
  sanitizeAcademicSelection,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Chapter, Exercise } from '../../types';

const cycles = getAcademicCycles();
const defaultSelection = sanitizeAcademicSelection({
  cycleId: cycles[0]?.id || '',
  levelId: getAcademicLevels(cycles[0]?.id)[0]?.id || '',
  filiereId: '',
});

const ExerciseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Exercise, 'id'>>({
    title: '',
    description: '',
    status: 'draft',
    cycleId: defaultSelection.cycleId || '',
    levelId: defaultSelection.levelId || '',
    filiereId: '',
    chapterId: '',
    difficulty: 'Intermédiaire',
    count: 1,
    level: getLevelLabel(defaultSelection.levelId),
    fileUrl: '',
    correctionUrl: '',
    filePath: '',
    correctionPath: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const chapterData = await curriculumService.getChapters({ includeInactive: true });
        setChapters(chapterData);

        if (!id) {
          return;
        }

        const exercise = await exerciseService.getExercise(id);
        if (!exercise) {
          setError('Devoir introuvable.');
          return;
        }

        const selection = sanitizeAcademicSelection({
          cycleId: exercise.cycleId,
          levelId: exercise.levelId,
          filiereId: exercise.filiereId || '',
        });

        setFormData({
          title: exercise.title || '',
          description: exercise.description || '',
          status: exercise.status || 'draft',
          cycleId: selection.cycleId || defaultSelection.cycleId || '',
          levelId: selection.levelId || defaultSelection.levelId || '',
          filiereId: selection.filiereId || '',
          chapterId: exercise.chapterId || '',
          difficulty: exercise.difficulty || 'Intermédiaire',
          count: exercise.count || 1,
          level: getLevelLabel(selection.levelId || exercise.levelId || '') || exercise.level || '',
          fileUrl: exercise.fileUrl || '',
          correctionUrl: exercise.correctionUrl || '',
          filePath: exercise.filePath || '',
          correctionPath: exercise.correctionPath || '',
          createdAt: exercise.createdAt,
          updatedAt: exercise.updatedAt,
        });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire devoir.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = React.useMemo(() => getAcademicLevels(formData.cycleId), [formData.cycleId]);
  const filteredChapters = React.useMemo(
    () => chapters.filter((chapter) => !formData.levelId || chapter.levelId === formData.levelId),
    [chapters, formData.levelId]
  );
  const filteredFilieres = React.useMemo(() => getAcademicFilieres(formData.levelId), [formData.levelId]);
  const filiereRequirement = getFiliereRequirement(formData);
  const showFiliereField = shouldShowFiliereField(formData);

  React.useEffect(() => {
    if (isFetching) {
      return;
    }

    const selection = sanitizeAcademicSelection({
      cycleId: formData.cycleId,
      levelId: formData.levelId,
      filiereId: formData.filiereId || '',
    });
    const nextChapterId = filteredChapters.some((chapter) => chapter.id === formData.chapterId)
      ? formData.chapterId
      : '';
    const nextLevelLabel = getLevelLabel(selection.levelId);

    if (
      selection.cycleId !== formData.cycleId ||
      selection.levelId !== formData.levelId ||
      selection.filiereId !== (formData.filiereId || '') ||
      nextChapterId !== formData.chapterId ||
      nextLevelLabel !== formData.level
    ) {
      setFormData((current) => ({
        ...current,
        cycleId: selection.cycleId || '',
        levelId: selection.levelId || '',
        filiereId: selection.filiereId || '',
        chapterId: nextChapterId,
        level: nextLevelLabel,
      }));
    }
  }, [
    filteredChapters,
    formData.chapterId,
    formData.cycleId,
    formData.filiereId,
    formData.level,
    formData.levelId,
    isFetching,
  ]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    setError('');
    setValidationError('');

    if (!formData.cycleId) {
      setValidationError('Sélectionne un cycle avant d’enregistrer le devoir.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    if (!formData.levelId) {
      setValidationError('Sélectionne un niveau avant d’enregistrer le devoir.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    if (filiereRequirement === 'required' && !formData.filiereId) {
      setValidationError('Sélectionne une filière pour ce niveau avant d’enregistrer le devoir.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const fileUrl = normalizeExternalFileUrl(formData.fileUrl || '');
      const correctionUrl = normalizeExternalFileUrl(formData.correctionUrl || '');

      await exerciseService.saveExercise(id || null, {
        ...formData,
        filiereId: showFiliereField ? formData.filiereId || '' : '',
        level: getLevelLabel(formData.levelId),
        fileUrl,
        filePath: '',
        correctionUrl,
        correctionPath: '',
      });
      navigate('/admin/exercises');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du devoir a échoué.');
    } finally {
      setIsSaving(false);
      submitLockRef.current = false;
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/exercises')} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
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
            <h1 className="text-3xl font-bold text-text-primary">{id ? 'Modifier le devoir' : 'Ajouter un devoir'}</h1>
            <p className="text-text-secondary mt-1">Ajoutez le devoir, son sujet et son corrigé avec la structure académique fixe.</p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <label className="text-sm font-bold text-text-primary">Difficulté</label>
            <select
              value={formData.difficulty}
              onChange={(event) =>
                setFormData((current) => ({ ...current, difficulty: event.target.value as Exercise['difficulty'] }))
              }
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              {DIFFICULTY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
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

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Cycle</label>
            <select
              value={formData.cycleId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  cycleId: event.target.value,
                  levelId: '',
                  chapterId: '',
                  filiereId: '',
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
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  levelId: event.target.value,
                  chapterId: '',
                  filiereId: '',
                }))
              }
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
            <label className="text-sm font-bold text-text-primary">
              Filière {showFiliereField ? (filiereRequirement === 'required' ? '(requise)' : '(optionnelle)') : ''}
            </label>
            <select
              value={formData.filiereId}
              disabled={!showFiliereField}
              onChange={(event) => setFormData((current) => ({ ...current, filiereId: event.target.value }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
            >
              <option value="">
                {!showFiliereField ? 'Non applicable' : filiereRequirement === 'required' ? 'Sélectionner une filière' : 'Aucune filière'}
              </option>
              {filteredFilieres.map((filiere) => (
                <option key={filiere.id} value={filiere.id}>
                  {filiere.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Chapitre</label>
            <select
              value={formData.chapterId}
              onChange={(event) => setFormData((current) => ({ ...current, chapterId: event.target.value }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Aucun</option>
              {filteredChapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>
                  {chapter.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Nombre d'exercices</label>
            <input
              type="number"
              min={1}
              value={formData.count}
              onChange={(event) => setFormData((current) => ({ ...current, count: Number(event.target.value) || 1 }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-text-primary">Sujet</label>
            <input
              type="url"
              value={formData.fileUrl}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  fileUrl: event.target.value,
                  filePath: '',
                }))
              }
              onBlur={(event) => {
                const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                if (normalizedUrl !== formData.fileUrl) {
                  setFormData((current) => ({
                    ...current,
                    fileUrl: normalizedUrl,
                    filePath: '',
                  }));
                }
              }}
              placeholder="Lien public web du sujet ou partage Google Drive"
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-bold text-text-primary">Corrigé</label>
            <input
              type="url"
              value={formData.correctionUrl}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  correctionUrl: event.target.value,
                  correctionPath: '',
                }))
              }
              onBlur={(event) => {
                const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                if (normalizedUrl !== formData.correctionUrl) {
                  setFormData((current) => ({
                    ...current,
                    correctionUrl: normalizedUrl,
                    correctionPath: '',
                  }));
                }
              }}
              placeholder="Lien public web du corrigé ou partage Google Drive"
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Statut</label>
          <select
            value={formData.status}
            onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Exercise['status'] }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="draft">Brouillon</option>
            <option value="published">Publié</option>
          </select>
        </div>
      </div>
    </form>
  );
};

export default ExerciseForm;
