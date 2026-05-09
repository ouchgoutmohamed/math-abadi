import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { courseService, exerciseService } from '../../../lib/firestore';
import { DIFFICULTY_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevels,
  getFiliereIds,
  getFiliereRequirement,
  getLevelLabel,
  matchesFiliere,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Course, Exercise } from '../../types';

const cycles = getAcademicCycles();

const ExerciseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Exercise, 'id'>>({
    title: '',
    description: '',
    status: 'draft',
    cycleId: '',
    levelId: '',
    filiereId: '',
    filiereIds: [],
    chapterId: '',
    courseId: '',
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
        const courseData = await courseService.getCourses({ includeDrafts: true });
        setCourses(courseData);

        if (!id) {
          return;
        }

        const exercise = await exerciseService.getExercise(id);
        if (!exercise) {
          setError('Devoir introuvable.');
          return;
        }

        const selectedCourse = courseData.find((course) => course.id === exercise.courseId);

        setFormData({
          title: exercise.title || '',
          description: exercise.description || '',
          status: exercise.status || 'draft',
          cycleId: selectedCourse?.cycleId || exercise.cycleId || '',
          levelId: selectedCourse?.levelId || exercise.levelId || '',
          filiereId: selectedCourse?.filiereId || exercise.filiereId || '',
          filiereIds: getFiliereIds(exercise).length
            ? getFiliereIds(exercise)
            : selectedCourse
              ? getFiliereIds(selectedCourse)
              : [],
          chapterId: '',
          courseId: selectedCourse?.id || exercise.courseId || '',
          difficulty: exercise.difficulty || 'Intermédiaire',
          count: exercise.count || 1,
          level: getLevelLabel(selectedCourse?.levelId || exercise.levelId || '') || exercise.level || '',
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

  const filteredLevels = React.useMemo(
    () => (formData.cycleId ? getAcademicLevels(formData.cycleId) : []),
    [formData.cycleId]
  );
  const filteredFilieres = React.useMemo(
    () => (formData.levelId ? getAcademicFilieres(formData.levelId) : []),
    [formData.levelId]
  );
  const filiereRequirement = getFiliereRequirement(formData);
  const showFiliereField = shouldShowFiliereField(formData);
  const selectedFiliereIds = React.useMemo(() => getFiliereIds(formData), [formData.filiereId, formData.filiereIds]);
  const filteredCourses = React.useMemo(
    () =>
      courses.filter((course) => {
        if (formData.cycleId && course.cycleId !== formData.cycleId) {
          return false;
        }

        if (formData.levelId && course.levelId !== formData.levelId) {
          return false;
        }

        if (selectedFiliereIds.length > 0 && !selectedFiliereIds.some((filiereId) => matchesFiliere(course, filiereId))) {
          return false;
        }

        return true;
      }),
    [courses, formData.cycleId, formData.levelId, selectedFiliereIds]
  );

  const toggleFiliere = (filiereId: string) => {
    setFormData((current) => {
      const currentIds = getFiliereIds(current);
      const nextIds = currentIds.includes(filiereId)
        ? currentIds.filter((id) => id !== filiereId)
        : [...currentIds, filiereId];

      return {
        ...current,
        filiereId: nextIds[0] || '',
        filiereIds: nextIds,
        courseId: '',
      };
    });
  };

  const handleCourseChange = (courseId: string) => {
    const selectedCourse = courses.find((course) => course.id === courseId);

    if (!selectedCourse) {
      setFormData((current) => ({ ...current, courseId: '', chapterId: '', level: '' }));
      return;
    }
    const courseFiliereIds = getFiliereIds(selectedCourse);

    setFormData((current) => ({
      ...current,
      cycleId: selectedCourse.cycleId,
      levelId: selectedCourse.levelId,
      filiereId: courseFiliereIds[0] || '',
      filiereIds: courseFiliereIds,
      chapterId: '',
      courseId: selectedCourse.id,
      level: getLevelLabel(selectedCourse.levelId),
    }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitLockRef.current) {
      return;
    }

    submitLockRef.current = true;
    setIsSaving(true);
    setError('');
    setValidationError('');

    const selectedCourse = courses.find((course) => course.id === formData.courseId);

    if (!selectedCourse) {
      setValidationError('Sélectionne le cours correspondant avant d’enregistrer le devoir.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }
    const savedFiliereIds = showFiliereField
      ? selectedFiliereIds.length
        ? selectedFiliereIds
        : getFiliereIds(selectedCourse)
      : [];

    if (filiereRequirement === 'required' && savedFiliereIds.length === 0) {
      setValidationError('Sélectionne au moins une filière avant d’enregistrer le devoir.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const fileUrl = normalizeExternalFileUrl(formData.fileUrl || '');
      const correctionUrl = normalizeExternalFileUrl(formData.correctionUrl || '');

      await exerciseService.saveExercise(id || null, {
        ...formData,
        cycleId: selectedCourse.cycleId,
        levelId: selectedCourse.levelId,
        filiereId: savedFiliereIds[0] || '',
        filiereIds: savedFiliereIds,
        chapterId: '',
        courseId: selectedCourse.id,
        level: getLevelLabel(selectedCourse.levelId),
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
            <p className="text-text-secondary mt-1">Chaque devoir doit être rattaché au cours correspondant.</p>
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
                  filiereId: '',
                  filiereIds: [],
                  chapterId: '',
                  courseId: '',
                  level: '',
                }))
              }
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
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
            <label className="text-sm font-bold text-text-primary">Niveau</label>
            <select
              value={formData.levelId}
              disabled={!formData.cycleId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  levelId: event.target.value,
                  filiereId: '',
                  filiereIds: [],
                  chapterId: '',
                  courseId: '',
                  level: getLevelLabel(event.target.value),
                }))
              }
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
            >
              <option value="">{formData.cycleId ? 'Choisir un niveau' : 'Choisir un cycle d’abord'}</option>
              {filteredLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">
              Filières {showFiliereField ? (filiereRequirement === 'required' ? '(au moins une requise)' : '(optionnelles)') : ''}
            </label>
            {showFiliereField ? (
              <div className="space-y-2 rounded-2xl border border-border-light bg-surface-muted p-3">
                {filteredFilieres.map((filiere) => (
                  <label key={filiere.id} className="flex items-start gap-3 text-sm font-medium text-text-secondary">
                    <input
                      type="checkbox"
                      checked={selectedFiliereIds.includes(filiere.id)}
                      onChange={() => toggleFiliere(filiere.id)}
                      className="mt-1"
                    />
                    <span>{filiere.name}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm text-text-secondary opacity-60">
                Non applicable
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Cours correspondant</label>
            <select
              required
              value={formData.courseId}
              disabled={!formData.levelId}
              onChange={(event) => handleCourseChange(event.target.value)}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
            >
              <option value="">{formData.levelId ? 'Sélectionner un cours' : 'Choisir un niveau d’abord'}</option>
              {filteredCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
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
