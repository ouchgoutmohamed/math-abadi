import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { courseService, curriculumService } from '../../../lib/firestore';
import { DIFFICULTY_OPTIONS } from '../../types';
import {
  normalizeExternalFileUrl,
  normalizeStringList,
  normalizeTagList,
  parseFirebaseErrorMessage,
  toCommaSeparatedString,
  toMultilineString,
} from '../../lib/utils';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevels,
  getFiliereRequirement,
  sanitizeAcademicSelection,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Chapter, Course } from '../../types';
import { useAuth } from '../../context/AuthContext';

const cycles = getAcademicCycles();
const defaultSelection = sanitizeAcademicSelection({
  cycleId: cycles[0]?.id || '',
  levelId: getAcademicLevels(cycles[0]?.id)[0]?.id || '',
  filiereId: '',
});

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [objectivesInput, setObjectivesInput] = React.useState('');
  const [tagsInput, setTagsInput] = React.useState('');
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Course, 'id'>>({
    title: '',
    description: '',
    content: '',
    cycleId: defaultSelection.cycleId || '',
    levelId: defaultSelection.levelId || '',
    chapterId: '',
    filiereId: '',
    status: 'draft',
    difficulty: 'Intermédiaire',
    duration: '1h',
    youtubeUrl: '',
    pdfUrl: '',
    pdfPath: '',
    coverImageUrl: '',
    coverImagePath: '',
    objectives: [],
    tags: [],
    authorId: '',
    authorName: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const chapterData = await curriculumService.getChapters();
        setChapters(chapterData);

        if (!id) {
          return;
        }

        const course = await courseService.getCourse(id);
        if (!course) {
          setError('Cours introuvable.');
          return;
        }

        const selection = sanitizeAcademicSelection({
          cycleId: course.cycleId,
          levelId: course.levelId,
          filiereId: course.filiereId || '',
        });

        setFormData({
          title: course.title || '',
          description: course.description || '',
          content: course.content || '',
          cycleId: selection.cycleId || defaultSelection.cycleId || '',
          levelId: selection.levelId || defaultSelection.levelId || '',
          chapterId: course.chapterId || '',
          filiereId: selection.filiereId || '',
          status: course.status || 'draft',
          difficulty: course.difficulty || 'Intermédiaire',
          duration: course.duration || '1h',
          youtubeUrl: course.youtubeUrl || '',
          pdfUrl: course.pdfUrl || '',
          pdfPath: course.pdfPath || '',
          coverImageUrl: course.coverImageUrl || '',
          coverImagePath: course.coverImagePath || '',
          objectives: course.objectives || [],
          tags: course.tags || [],
          authorId: course.authorId || '',
          authorName: course.authorName || '',
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        });
        setObjectivesInput(toMultilineString(course.objectives || []));
        setTagsInput(toCommaSeparatedString(course.tags || []));
      } catch (err) {
        console.error(err);
        setError(parseFirebaseErrorMessage(err) || 'Impossible de charger le formulaire du cours.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = React.useMemo(() => getAcademicLevels(formData.cycleId), [formData.cycleId]);
  const filteredFilieres = React.useMemo(() => getAcademicFilieres(formData.levelId), [formData.levelId]);
  const filteredChapters = React.useMemo(
    () => chapters.filter((chapter) => !formData.levelId || chapter.levelId === formData.levelId),
    [chapters, formData.levelId]
  );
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
      : filteredChapters[0]?.id || '';

    if (
      selection.cycleId !== formData.cycleId ||
      selection.levelId !== formData.levelId ||
      selection.filiereId !== (formData.filiereId || '') ||
      nextChapterId !== formData.chapterId
    ) {
      setFormData((current) => ({
        ...current,
        cycleId: selection.cycleId || '',
        levelId: selection.levelId || '',
        filiereId: selection.filiereId || '',
        chapterId: nextChapterId,
      }));
    }
  }, [
    filteredChapters,
    formData.chapterId,
    formData.cycleId,
    formData.filiereId,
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

    if (!formData.levelId) {
      setValidationError('Sélectionne un niveau avant d’enregistrer le cours.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    if (!formData.chapterId) {
      setValidationError('Aucun chapitre disponible pour ce niveau. Crée d’abord un chapitre ou sélectionne un autre niveau.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    if (filiereRequirement === 'required' && !formData.filiereId) {
      setValidationError('Sélectionne une filière pour ce niveau avant d’enregistrer le cours.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const pdfUrl = normalizeExternalFileUrl(formData.pdfUrl || '');
      const coverImageUrl = normalizeExternalFileUrl(formData.coverImageUrl || '');

      await courseService.saveCourse(id || null, {
        ...formData,
        filiereId: showFiliereField ? formData.filiereId || '' : '',
        objectives: normalizeStringList(objectivesInput),
        tags: normalizeTagList(tagsInput),
        pdfUrl,
        pdfPath: '',
        coverImageUrl,
        coverImagePath: '',
        authorId: user?.uid || formData.authorId || '',
        authorName: user?.displayName || user?.email || formData.authorName || '',
      });

      navigate('/admin/courses');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du cours a échoué.');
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/courses')} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-5xl mx-auto">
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier le cours' : 'Ajouter un cours'}</h1>
            <p className="text-zinc-500 mt-1">Flux recommande: colle un lien public web, Google Drive ou un lien direct dans Firestore.</p>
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
      {validationError ? <AdminErrorState message={validationError} /> : null}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Titre du cours</label>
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

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">Contenu</label>
              <textarea
                rows={16}
                required
                value={formData.content}
                onChange={(event) => setFormData((current) => ({ ...current, content: event.target.value }))}
                className="w-full px-4 py-4 bg-white border border-zinc-100 rounded-xl text-sm outline-none resize-none font-mono focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm space-y-6">
            <h3 className="font-bold text-zinc-900">Ressources et médias</h3>
            <p className="text-xs text-zinc-500">Mode liens uniquement: les uploads de fichiers sont désactivés.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-bold text-zinc-900">PDF du cours</label>
                <input
                  type="url"
                  value={formData.pdfUrl}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      pdfUrl: event.target.value,
                      pdfPath: '',
                    }))
                  }
                  onBlur={(event) => {
                    const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                    if (normalizedUrl !== formData.pdfUrl) {
                      setFormData((current) => ({
                        ...current,
                        pdfUrl: normalizedUrl,
                        pdfPath: '',
                      }));
                    }
                  }}
                  placeholder="https://... lien web public ou partage Google Drive"
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
                <p className="text-xs text-zinc-400">
                  Option recommandée: colle ici un lien public web. Les liens Google Drive partagés seront normalisés automatiquement.
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-zinc-900">Image de couverture</label>
                <input
                  type="url"
                  value={formData.coverImageUrl}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      coverImageUrl: event.target.value,
                      coverImagePath: '',
                    }))
                  }
                  onBlur={(event) => {
                    const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                    if (normalizedUrl !== formData.coverImageUrl) {
                      setFormData((current) => ({
                        ...current,
                        coverImageUrl: normalizedUrl,
                        coverImagePath: '',
                      }));
                    }
                  }}
                  placeholder="Lien public web de l'image ou partage Google Drive"
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-zinc-900">URL YouTube</label>
              <input
                type="url"
                value={formData.youtubeUrl}
                onChange={(event) => setFormData((current) => ({ ...current, youtubeUrl: event.target.value }))}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
            <h3 className="font-bold text-zinc-900">Publication</h3>

            <select
              value={formData.status}
              onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Course['status'] }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
            <h3 className="font-bold text-zinc-900">Catégorisation</h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Cycle</label>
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
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Niveau</label>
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
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chapitre</label>
              <select
                required
                value={formData.chapterId}
                onChange={(event) => setFormData((current) => ({ ...current, chapterId: event.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              >
                <option value="">{filteredChapters.length === 0 ? 'Aucun chapitre disponible' : 'Sélectionner un chapitre'}</option>
                {filteredChapters.map((chapter) => (
                  <option key={chapter.id} value={chapter.id}>
                    {chapter.title}
                  </option>
                ))}
              </select>
              {filteredChapters.length === 0 ? (
                <p className="text-xs text-amber-700">
                  Aucun chapitre trouvé pour ce niveau. Va d’abord dans l’admin chapitres pour en créer un.
                </p>
              ) : null}
            </div>

            {showFiliereField ? (
              <div className="space-y-2">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Filière {filiereRequirement === 'required' ? '(requise)' : '(optionnelle)'}
                </label>
                <select
                  value={formData.filiereId}
                  onChange={(event) => setFormData((current) => ({ ...current, filiereId: event.target.value }))}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
                >
                  <option value="">{filiereRequirement === 'required' ? 'Sélectionner une filière' : 'Aucune filière'}</option>
                  {filteredFilieres.map((filiere) => (
                    <option key={filiere.id} value={filiere.id}>
                      {filiere.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <p className="text-xs text-zinc-500">Au collège, les cours ne sont pas rattachés à une filière.</p>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm space-y-4">
            <h3 className="font-bold text-zinc-900">Métadonnées</h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Difficulté</label>
              <select
                value={formData.difficulty}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, difficulty: event.target.value as Course['difficulty'] }))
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

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Durée</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(event) => setFormData((current) => ({ ...current, duration: event.target.value }))}
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Objectifs pédagogiques</label>
              <textarea
                rows={5}
                value={objectivesInput}
                onChange={(event) => setObjectivesInput(event.target.value)}
                placeholder="Un objectif par ligne"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Tags</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="algèbre, suites, bac"
                className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CourseForm;
