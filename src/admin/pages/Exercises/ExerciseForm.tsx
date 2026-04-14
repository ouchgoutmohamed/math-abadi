import React from 'react';
import { ArrowLeft, Loader2, Save, Upload } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import {
  curriculumService,
  exerciseService,
  levelService,
  storageService,
  cycleService,
} from '../../../lib/firestore';
import { DIFFICULTY_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Chapter, Cycle, Exercise, Level } from '../../types';

const ExerciseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [exerciseFile, setExerciseFile] = React.useState<File | null>(null);
  const [correctionFile, setCorrectionFile] = React.useState<File | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Exercise, 'id'>>({
    title: '',
    description: '',
    status: 'draft',
    cycleId: '',
    levelId: '',
    chapterId: '',
    difficulty: 'Intermédiaire',
    count: 1,
    level: '',
    fileUrl: '',
    correctionUrl: '',
    filePath: '',
    correctionPath: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [cycleData, levelData, chapterData] = await Promise.all([
          cycleService.getCycles(),
          levelService.getLevels(),
          curriculumService.getChapters(),
        ]);
        setCycles(cycleData);
        setLevels(levelData);
        setChapters(chapterData);

        if (id) {
          const exercise = await exerciseService.getExercise(id);
          if (!exercise) {
            setError('Exercice introuvable.');
            return;
          }
          setFormData({
            title: exercise.title || '',
            description: exercise.description || '',
            status: exercise.status || 'draft',
            cycleId: exercise.cycleId || '',
            levelId: exercise.levelId || '',
            chapterId: exercise.chapterId || '',
            difficulty: exercise.difficulty || 'Intermédiaire',
            count: exercise.count || 1,
            level: exercise.level || '',
            fileUrl: exercise.fileUrl || '',
            correctionUrl: exercise.correctionUrl || '',
            filePath: exercise.filePath || '',
            correctionPath: exercise.correctionPath || '',
            createdAt: exercise.createdAt,
            updatedAt: exercise.updatedAt,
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
        setError('Impossible de charger le formulaire exercice.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = levels.filter((level) => !formData.cycleId || level.cycleId === formData.cycleId);
  const filteredChapters = chapters.filter((chapter) => !formData.levelId || chapter.levelId === formData.levelId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    setError('');

    try {
      let fileUrl = formData.fileUrl;
      let filePath = formData.filePath;
      let correctionUrl = formData.correctionUrl;
      let correctionPath = formData.correctionPath;

      if (!exerciseFile) {
        fileUrl = normalizeExternalFileUrl(formData.fileUrl || '');
        if (fileUrl !== formData.fileUrl) {
          filePath = '';
        }
      }

      if (!correctionFile) {
        correctionUrl = normalizeExternalFileUrl(formData.correctionUrl || '');
        if (correctionUrl !== formData.correctionUrl) {
          correctionPath = '';
        }
      }

      if (exerciseFile) {
        const upload = await storageService.uploadMediaFile(exerciseFile, 'exercises');
        fileUrl = upload.url;
        filePath = upload.storagePath;
      }

      if (correctionFile) {
        const upload = await storageService.uploadMediaFile(correctionFile, 'exercises/corrections');
        correctionUrl = upload.url;
        correctionPath = upload.storagePath;
      }

      const levelLabel = levels.find((level) => level.id === formData.levelId)?.name || formData.level;

      await exerciseService.saveExercise(id || null, {
        ...formData,
        level: levelLabel,
        fileUrl,
        filePath,
        correctionUrl,
        correctionPath,
      });
      navigate('/admin/exercises');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de l’exercice a échoué.');
    } finally {
      setIsSaving(false);
      submitLockRef.current = false;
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/exercises')} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier un exercice' : 'Ajouter un exercice'}</h1>
            <p className="text-zinc-500 mt-1">Ajoutez la série et son corrigé de façon réellement exploitable.</p>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
            <label className="text-sm font-bold text-zinc-900">Difficulté</label>
            <select
              value={formData.difficulty}
              onChange={(event) =>
                setFormData((current) => ({ ...current, difficulty: event.target.value as Exercise['difficulty'] }))
              }
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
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
          <label className="text-sm font-bold text-zinc-900">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cycle</label>
            <select
              value={formData.cycleId}
              onChange={(event) => setFormData((current) => ({ ...current, cycleId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="">Aucun</option>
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
              <option value="">Aucun</option>
              {filteredLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Chapitre</label>
            <select
              value={formData.chapterId}
              onChange={(event) => setFormData((current) => ({ ...current, chapterId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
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
            <label className="text-sm font-bold text-zinc-900">Nombre d'exercices</label>
            <input
              type="number"
              min={1}
              value={formData.count}
              onChange={(event) => setFormData((current) => ({ ...current, count: Number(event.target.value) || 1 }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-900">Sujet</label>
            <label className="px-4 py-3 bg-zinc-100 text-zinc-900 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-200 cursor-pointer w-fit">
              <Upload className="w-4 h-4" />
              Choisir le PDF
              <input type="file" accept=".pdf" onChange={(event) => setExerciseFile(event.target.files?.[0] || null)} className="hidden" />
            </label>
            <p className="text-sm text-zinc-500">{exerciseFile?.name || formData.fileUrl || 'Aucun sujet sélectionné'}</p>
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
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-900">Corrigé</label>
            <label className="px-4 py-3 bg-zinc-100 text-zinc-900 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-200 cursor-pointer w-fit">
              <Upload className="w-4 h-4" />
              Choisir le corrigé
              <input type="file" accept=".pdf" onChange={(event) => setCorrectionFile(event.target.files?.[0] || null)} className="hidden" />
            </label>
            <p className="text-sm text-zinc-500">{correctionFile?.name || formData.correctionUrl || 'Aucun corrigé sélectionné'}</p>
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
              placeholder="Lien public web du corrige ou partage Google Drive"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-zinc-900">Statut</label>
          <select
            value={formData.status}
            onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Exercise['status'] }))}
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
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
