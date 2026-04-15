import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { courseService, curriculumService, resourceService } from '../../../lib/firestore';
import { RESOURCE_TYPE_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevel,
  getAcademicLevels,
  getFiliereRequirement,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Chapter, Course, Resource } from '../../types';

const cycles = getAcademicCycles();

const ResourceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Resource, 'id'>>({
    title: '',
    description: '',
    type: 'pdf',
    status: 'draft',
    cycleId: '',
    levelId: '',
    filiereId: '',
    chapterId: '',
    courseId: '',
    fileUrl: '',
    imageUrl: '',
    externalUrl: '',
    filePath: '',
    size: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [chapterData, courseData] = await Promise.all([
          curriculumService.getChapters(),
          courseService.getCourses({ includeDrafts: true }),
        ]);

        setChapters(chapterData);
        setCourses(courseData);

        if (!id) {
          return;
        }

        const resource = await resourceService.getResource(id);
        if (!resource) {
          setError('Ressource introuvable.');
          return;
        }

        const inferredCycleId =
          resource.cycleId ||
          getAcademicLevel(resource.levelId)?.cycleId ||
          '';

        setFormData({
          title: resource.title || '',
          description: resource.description || '',
          type: resource.type || 'pdf',
          status: resource.status || 'draft',
          cycleId: inferredCycleId,
          levelId: resource.levelId || '',
          filiereId: resource.filiereId || '',
          chapterId: resource.chapterId || '',
          courseId: resource.courseId || '',
          fileUrl: resource.fileUrl || '',
          imageUrl: resource.imageUrl || '',
          externalUrl: resource.externalUrl || '',
          filePath: resource.filePath || '',
          size: resource.size || '',
          createdAt: resource.createdAt,
          updatedAt: resource.updatedAt,
        });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire ressource.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = React.useMemo(
    () => (formData.cycleId ? getAcademicLevels(formData.cycleId) : []),
    [formData.cycleId]
  );
  const filteredFilieres = React.useMemo(
    () => (formData.levelId ? getAcademicFilieres(formData.levelId) : []),
    [formData.levelId]
  );
  const filteredChapters = React.useMemo(
    () => (formData.levelId ? chapters.filter((chapter) => chapter.levelId === formData.levelId) : []),
    [chapters, formData.levelId]
  );
  const filteredCourses = React.useMemo(
    () => (formData.chapterId ? courses.filter((course) => course.chapterId === formData.chapterId) : []),
    [courses, formData.chapterId]
  );
  const filiereRequirement = getFiliereRequirement(formData);
  const showFiliereField = shouldShowFiliereField(formData);

  React.useEffect(() => {
    if (isFetching) {
      return;
    }

    const nextLevelId =
      formData.cycleId && filteredLevels.some((level) => level.id === formData.levelId) ? formData.levelId : '';
    const nextFiliereId =
      showFiliereField && filteredFilieres.some((filiere) => filiere.id === formData.filiereId) ? formData.filiereId : '';
    const nextChapterId =
      nextLevelId && filteredChapters.some((chapter) => chapter.id === formData.chapterId) ? formData.chapterId : '';
    const nextCourseId =
      nextChapterId && filteredCourses.some((course) => course.id === formData.courseId) ? formData.courseId : '';

    if (
      nextLevelId !== formData.levelId ||
      nextFiliereId !== formData.filiereId ||
      nextChapterId !== formData.chapterId ||
      nextCourseId !== formData.courseId
    ) {
      setFormData((current) => ({
        ...current,
        levelId: nextLevelId,
        filiereId: nextFiliereId,
        chapterId: nextChapterId,
        courseId: nextCourseId,
      }));
    }
  }, [
    filteredChapters,
    filteredCourses,
    filteredFilieres,
    filteredLevels,
    formData.chapterId,
    formData.courseId,
    formData.cycleId,
    formData.filiereId,
    formData.levelId,
    isFetching,
    showFiliereField,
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

    if (filiereRequirement === 'required' && !formData.filiereId) {
      setValidationError('Sélectionne une filière pour ce niveau avant d’enregistrer la ressource.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const normalizedExternalUrl = normalizeExternalFileUrl(formData.externalUrl || '');

      await resourceService.saveResource(id || null, {
        ...formData,
        filiereId: showFiliereField ? formData.filiereId || '' : '',
        externalUrl: normalizedExternalUrl,
        fileUrl: normalizedExternalUrl ? '' : formData.fileUrl,
        imageUrl: normalizedExternalUrl ? '' : formData.imageUrl,
        filePath: normalizedExternalUrl ? '' : formData.filePath,
        size: normalizedExternalUrl ? '' : formData.size,
      });
      navigate('/admin/resources');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de la ressource a échoué.');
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
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/resources')} />;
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier la ressource' : 'Ajouter une ressource'}</h1>
            <p className="text-zinc-500 mt-1">Chaque ressource peut rester globale ou être rattachée à un niveau, une filière, un chapitre ou un cours.</p>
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
            <label className="text-sm font-bold text-zinc-900">Type</label>
            <select
              value={formData.type}
              onChange={(event) => setFormData((current) => ({ ...current, type: event.target.value as Resource['type'] }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              {RESOURCE_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cycle</label>
            <select
              value={formData.cycleId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  cycleId: event.target.value,
                  levelId: '',
                  filiereId: '',
                  chapterId: '',
                  courseId: '',
                }))
              }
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
              disabled={!formData.cycleId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  levelId: event.target.value,
                  filiereId: '',
                  chapterId: '',
                  courseId: '',
                }))
              }
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900 disabled:opacity-60"
            >
              <option value="">{formData.cycleId ? 'Aucun' : 'Choisir un cycle d’abord'}</option>
              {filteredLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">
              Filière {showFiliereField ? (filiereRequirement === 'required' ? '(requise)' : '(optionnelle)') : ''}
            </label>
            <select
              value={formData.filiereId}
              disabled={!showFiliereField}
              onChange={(event) => setFormData((current) => ({ ...current, filiereId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900 disabled:opacity-60"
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
            <label className="text-sm font-bold text-zinc-900">Chapitre</label>
            <select
              value={formData.chapterId}
              disabled={!formData.levelId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  chapterId: event.target.value,
                  courseId: '',
                }))
              }
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900 disabled:opacity-60"
            >
              <option value="">{formData.levelId ? 'Aucun' : 'Choisir un niveau d’abord'}</option>
              {filteredChapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>
                  {chapter.title}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Cours</label>
            <select
              value={formData.courseId}
              disabled={!formData.chapterId}
              onChange={(event) => setFormData((current) => ({ ...current, courseId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900 disabled:opacity-60"
            >
              <option value="">{formData.chapterId ? 'Global' : 'Choisir un chapitre d’abord'}</option>
              {filteredCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Lien public web</label>
            <input
              type="url"
              value={formData.externalUrl}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  externalUrl: event.target.value,
                  filePath: '',
                }))
              }
              onBlur={(event) => {
                const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                if (normalizedUrl !== formData.externalUrl) {
                  setFormData((current) => ({
                    ...current,
                    externalUrl: normalizedUrl,
                    filePath: '',
                  }));
                }
              }}
              placeholder="https://... ou partage Google Drive"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
            <p className="text-xs text-zinc-400">Recommandé: colle un lien public web. Les uploads sont désactivés.</p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Statut</label>
            <select
              value={formData.status}
              onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Resource['status'] }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-zinc-500">Mode liens uniquement actif pour les ressources.</p>
      </div>
    </form>
  );
};

export default ResourceForm;
