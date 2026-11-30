import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { courseService } from '../../../lib/firestore';
import { DIFFICULTY_OPTIONS } from '../../types';
import {
  normalizeExternalFileUrl,
  normalizeExternalImageUrl,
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
  getFiliereIds,
  getFiliereRequirement,
  sanitizeAcademicSelection,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Course } from '../../types';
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
  const [objectivesInput, setObjectivesInput] = React.useState('');
  const [tagsInput, setTagsInput] = React.useState('');
  const [keywordsInput, setKeywordsInput] = React.useState('');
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
    filiereIds: [],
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
    keywords: [],
    authorId: '',
    authorName: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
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
          filiereIds: course.filiereIds || [],
        });

        setFormData({
          title: course.title || '',
          description: course.description || '',
          content: course.content || '',
          cycleId: selection.cycleId || defaultSelection.cycleId || '',
          levelId: selection.levelId || defaultSelection.levelId || '',
          chapterId: course.chapterId || '',
          filiereId: selection.filiereId || '',
          filiereIds: selection.filiereIds || [],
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
          keywords: course.keywords || [],
          authorId: course.authorId || '',
          authorName: course.authorName || '',
          createdAt: course.createdAt,
          updatedAt: course.updatedAt,
        });
        setObjectivesInput(toMultilineString(course.objectives || []));
        setTagsInput(toCommaSeparatedString(course.tags || []));
        setKeywordsInput(toCommaSeparatedString(course.keywords || []));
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
  const filiereRequirement = getFiliereRequirement(formData);
  const showFiliereField = shouldShowFiliereField(formData);
  const selectedFiliereIds = React.useMemo(() => getFiliereIds(formData), [formData.filiereId, formData.filiereIds]);

  React.useEffect(() => {
    if (isFetching) {
      return;
    }

    const selection = sanitizeAcademicSelection({
      cycleId: formData.cycleId,
      levelId: formData.levelId,
      filiereId: formData.filiereId || '',
      filiereIds: selectedFiliereIds,
    });
    const nextFiliereIds = selection.filiereIds || [];

    if (
      selection.cycleId !== formData.cycleId ||
      selection.levelId !== formData.levelId ||
      nextFiliereIds.join('|') !== selectedFiliereIds.join('|')
    ) {
      setFormData((current) => ({
        ...current,
        cycleId: selection.cycleId || '',
        levelId: selection.levelId || '',
        filiereId: nextFiliereIds[0] || '',
        filiereIds: nextFiliereIds,
        chapterId: '',
      }));
    }
  }, [
    formData.cycleId,
    formData.filiereId,
    formData.filiereIds,
    formData.levelId,
    isFetching,
    selectedFiliereIds,
  ]);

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
      };
    });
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

    if (!formData.levelId) {
      setValidationError('Sélectionne un niveau avant d’enregistrer le cours.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    const savedFiliereIds = showFiliereField ? selectedFiliereIds : [];

    if (filiereRequirement === 'required' && savedFiliereIds.length === 0) {
      setValidationError('Sélectionne au moins une filière pour ce niveau avant d’enregistrer le cours.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const pdfUrl = normalizeExternalFileUrl(formData.pdfUrl || '');
      const coverImageUrl = normalizeExternalImageUrl(formData.coverImageUrl || '');

      await courseService.saveCourse(id || null, {
        ...formData,
        chapterId: '',
        filiereId: savedFiliereIds[0] || '',
        filiereIds: savedFiliereIds,
        objectives: normalizeStringList(objectivesInput),
        tags: normalizeTagList(tagsInput),
        keywords: normalizeTagList(keywordsInput),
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
        <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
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
            className="p-2 hover:bg-surface-strong rounded-xl transition-all text-text-secondary hover:text-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{id ? 'Modifier le cours' : 'Ajouter un cours'}</h1>
            <p className="text-text-secondary mt-1">Flux recommande: colle un lien public web, Google Drive ou un lien direct dans Firestore.</p>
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

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-text-primary">Titre du cours</label>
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
              <p className="text-xs text-text-tertiary">Utilisée pour le référencement (balise meta description), non affichée sur la page.</p>
            </div>

            <div className="space-y-2">
              <label htmlFor="course-keywords" className="text-sm font-bold text-text-primary">Mots-clés de la leçon</label>
              <input
                id="course-keywords"
                type="text"
                value={keywordsInput}
                onChange={(event) => setKeywordsInput(event.target.value)}
                placeholder="PGCD, PPCM, nombres premiers, critères de divisibilité"
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
              <p className="text-xs text-text-tertiary">Séparés par des virgules. Affichés sous le titre de la leçon.</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-text-primary">Contenu</label>
              <p className="text-xs text-text-tertiary">Conservé dans la base, mais non affiché sur la page de la leçon.</p>
              <textarea
                rows={16}
                value={formData.content}
                onChange={(event) => setFormData((current) => ({ ...current, content: event.target.value }))}
                className="w-full px-4 py-4 bg-surface border border-border-light rounded-xl text-sm outline-none resize-none font-mono focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
            <h3 className="font-bold text-text-primary">Ressources et médias</h3>
            <p className="text-xs text-text-secondary">Mode liens uniquement: les uploads de fichiers sont désactivés.</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-bold text-text-primary">PDF du cours</label>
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
                    const normalizedUrl = normalizeExternalImageUrl(event.target.value);
                    if (normalizedUrl !== formData.pdfUrl) {
                      setFormData((current) => ({
                        ...current,
                        pdfUrl: normalizedUrl,
                        pdfPath: '',
                      }));
                    }
                  }}
                  placeholder="https://... lien web public ou partage Google Drive"
                  className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                />
                <p className="text-xs text-text-tertiary">
                  Option recommandée: colle ici un lien public web. Les liens Google Drive partagés seront normalisés automatiquement.
                </p>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-bold text-text-primary">Image de couverture</label>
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
                  className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-text-primary">URL YouTube</label>
              <input
                type="url"
                value={formData.youtubeUrl}
                onChange={(event) => setFormData((current) => ({ ...current, youtubeUrl: event.target.value }))}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-4">
            <h3 className="font-bold text-text-primary">Publication</h3>

            <select
              value={formData.status}
              onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Course['status'] }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>

          <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-4">
            <h3 className="font-bold text-text-primary">Catégorisation</h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Cycle</label>
              <select
                value={formData.cycleId}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    cycleId: event.target.value,
                    levelId: '',
                    filiereId: '',
                    filiereIds: [],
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
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Niveau</label>
              <select
                value={formData.levelId}
                onChange={(event) =>
                  setFormData((current) => ({
                    ...current,
                    levelId: event.target.value,
                    filiereId: '',
                    filiereIds: [],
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

            {showFiliereField ? (
              <div className="space-y-2">
                <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">
                  Filières {filiereRequirement === 'required' ? '(au moins une requise)' : '(optionnelles)'}
                </label>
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
              </div>
            ) : (
              <p className="text-xs text-text-secondary">Au collège, les cours ne sont pas rattachés à une filière.</p>
            )}
          </div>

          <div className="bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-4">
            <h3 className="font-bold text-text-primary">Métadonnées</h3>

            <div className="space-y-2">
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Difficulté</label>
              <select
                value={formData.difficulty}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, difficulty: event.target.value as Course['difficulty'] }))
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

            <div className="space-y-2">
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Durée</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(event) => setFormData((current) => ({ ...current, duration: event.target.value }))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Objectifs pédagogiques</label>
              <textarea
                rows={5}
                value={objectivesInput}
                onChange={(event) => setObjectivesInput(event.target.value)}
                placeholder="Un objectif par ligne"
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Tags (non affichés)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="algèbre, suites, bac"
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default CourseForm;
