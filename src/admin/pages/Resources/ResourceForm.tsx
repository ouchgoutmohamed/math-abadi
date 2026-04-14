import React from 'react';
import { ArrowLeft, Loader2, Save, Upload } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import {
  courseService,
  curriculumService,
  levelService,
  resourceService,
  storageService,
  cycleService,
} from '../../../lib/firestore';
import { RESOURCE_TYPE_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Chapter, Course, Cycle, Level, Resource } from '../../types';

const ResourceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [file, setFile] = React.useState<File | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Resource, 'id'>>({
    title: '',
    description: '',
    type: 'pdf',
    status: 'draft',
    cycleId: '',
    levelId: '',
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
        const [cycleData, levelData, chapterData, courseData] = await Promise.all([
          cycleService.getCycles(),
          levelService.getLevels(),
          curriculumService.getChapters(),
          courseService.getCourses({ includeDrafts: true }),
        ]);

        setCycles(cycleData);
        setLevels(levelData);
        setChapters(chapterData);
        setCourses(courseData);

        if (id) {
          const resource = await resourceService.getResource(id);
          if (!resource) {
            setError('Ressource introuvable.');
            return;
          }
          setFormData({
            title: resource.title || '',
            description: resource.description || '',
            type: resource.type || 'pdf',
            status: resource.status || 'draft',
            cycleId: resource.cycleId || '',
            levelId: resource.levelId || '',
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
        } else {
          setFormData((current) => ({
            ...current,
            cycleId: cycleData[0]?.id || '',
            levelId: levelData[0]?.id || '',
          }));
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire ressource.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = levels.filter((level) => !formData.cycleId || level.cycleId === formData.cycleId);
  const filteredChapters = chapters.filter((chapter) => !formData.levelId || chapter.levelId === formData.levelId);
  const filteredCourses = courses.filter((course) => !formData.chapterId || course.chapterId === formData.chapterId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    setError('');

    try {
      const normalizedExternalUrl = normalizeExternalFileUrl(formData.externalUrl || '');
      let uploadedData: Partial<Resource> = {};

      if (file) {
        const upload = await storageService.uploadMediaFile(file, 'resources');
        uploadedData = {
          fileUrl: upload.url,
          filePath: upload.storagePath,
          size: `${Math.round(upload.size / 1024)} KB`,
          type: formData.type === 'image' ? 'image' : formData.type,
        };
      }

      await resourceService.saveResource(id || null, {
        ...formData,
        externalUrl: normalizedExternalUrl,
        fileUrl: file ? uploadedData.fileUrl || '' : normalizedExternalUrl ? '' : formData.fileUrl,
        imageUrl: file ? uploadedData.imageUrl || '' : normalizedExternalUrl ? '' : formData.imageUrl,
        filePath: file ? uploadedData.filePath || '' : normalizedExternalUrl ? '' : formData.filePath,
        size: file ? uploadedData.size || '' : normalizedExternalUrl ? '' : formData.size,
        ...uploadedData,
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
            <p className="text-zinc-500 mt-1">Chaque ressource peut être rattachée à un cours ou publiée globalement.</p>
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
            <label className="text-sm font-bold text-zinc-900">Cours</label>
            <select
              value={formData.courseId}
              onChange={(event) => setFormData((current) => ({ ...current, courseId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="">Global</option>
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
            <p className="text-xs text-zinc-400">
              Recommande: colle un lien public web si tu ne veux pas uploader de fichier.
            </p>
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

        <div className="space-y-3">
          <label className="text-sm font-bold text-zinc-900">Fichier</label>
          <div className="flex items-center gap-4">
            <label className="px-4 py-3 bg-zinc-100 text-zinc-900 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-200 cursor-pointer">
              <Upload className="w-4 h-4" />
              Choisir un fichier
              <input
                type="file"
                accept=".pdf,image/*,video/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
            <span className="text-sm text-zinc-500">{file?.name || formData.fileUrl || 'Aucun fichier sélectionné'}</span>
          </div>
        </div>
      </div>
    </form>
  );
};

export default ResourceForm;
