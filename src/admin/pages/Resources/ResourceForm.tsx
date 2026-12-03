import React from 'react';
import { ArrowLeft, Check, Copy, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { courseService, resourceService } from '../../../lib/firestore';
import { DOCUMENT_AUDIENCE_OPTIONS, DOCUMENT_CATEGORY_OPTIONS, RESOURCE_TYPE_OPTIONS } from '../../types';
import { describeQuizContent, parseQuizJson, QUIZ_MODE_LABELS, toPlainText } from '../../../lib/quiz';
import { buildQuizPrompt, QUIZ_PROMPT_COUNTS, type QuizPromptCount } from '../../../lib/quizPrompt';

const QUIZ_JSON_PLACEHOLDER = `{
  "title": "Arithmétique dans N — Réviser le cours",
  "mode": "revision",
  "lesson": "Arithmétique dans N",
  "level": "Tronc commun",
  "questions": [
    {"type": "qcm4", "question": "Que vaut $\\\\mathrm{PGCD}(12, 18)$ ?", "choices": ["6", "3", "12", "36"], "explanation": "...", "topic": "PGCD", "difficulty": 1},
    {"type": "vrai_faux", "question": "Tout nombre premier est impair.", "answer": false, "explanation": "2 est premier et pair.", "topic": "Nombres premiers", "difficulty": 1}
  ]
}`;
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import {
  getAcademicCycles,
  getAcademicFiliere,
  getAcademicFilieres,
  getAcademicLevels,
  getLevelLabel,
  getFiliereIds,
  getFiliereRequirement,
  matchesFiliere,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Course, Resource } from '../../types';

const cycles = getAcademicCycles();

const ResourceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
    filiereIds: [],
    chapterId: '',
    courseId: '',
    fileUrl: '',
    imageUrl: '',
    externalUrl: '',
    filePath: '',
    size: '',
    category: '',
    audience: '',
    pdfUrl: '',
    wordUrl: '',
    latexUrl: '',
    quizJson: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const courseData = await courseService.getCourses({ includeDrafts: true });
        setCourses(courseData);

        if (!id) {
          return;
        }

        const resource = await resourceService.getResource(id);
        if (!resource) {
          setError('Ressource introuvable.');
          return;
        }

        const selectedCourse = courseData.find((course) => course.id === resource.courseId);

        setFormData({
          title: resource.title || '',
          description: resource.description || '',
          type: resource.type || 'pdf',
          status: resource.status || 'draft',
          cycleId: selectedCourse?.cycleId || resource.cycleId || '',
          levelId: selectedCourse?.levelId || resource.levelId || '',
          filiereId: selectedCourse?.filiereId || resource.filiereId || '',
          filiereIds: selectedCourse ? getFiliereIds(selectedCourse) : getFiliereIds(resource),
          chapterId: '',
          courseId: selectedCourse?.id || resource.courseId || '',
          fileUrl: resource.fileUrl || '',
          imageUrl: resource.imageUrl || '',
          externalUrl: resource.externalUrl || '',
          filePath: resource.filePath || '',
          size: resource.size || '',
          category: resource.category || '',
          audience: resource.audience || '',
          pdfUrl: resource.pdfUrl || '',
          wordUrl: resource.wordUrl || '',
          latexUrl: resource.latexUrl || '',
          quizJson: resource.quizJson || '',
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
  const isQuiz = formData.type === 'quiz';
  const quizCheck = React.useMemo(
    () => (isQuiz && formData.quizJson?.trim() ? parseQuizJson(formData.quizJson) : null),
    [isQuiz, formData.quizJson]
  );
  const [promptCount, setPromptCount] = React.useState<QuizPromptCount>(30);
  const [promptCopied, setPromptCopied] = React.useState(false);
  const promptRef = React.useRef<HTMLTextAreaElement>(null);
  const quizCourse = courses.find((course) => course.id === formData.courseId);
  const quizPrompt = React.useMemo(() => {
    if (!quizCourse) {
      return buildQuizPrompt({ count: promptCount });
    }
    const filieres = getFiliereIds(quizCourse)
      .map((filiereId) => getAcademicFiliere(filiereId)?.shortName)
      .filter(Boolean);
    return buildQuizPrompt({
      lesson: toPlainText(quizCourse.title),
      level: `${getLevelLabel(quizCourse.levelId)}${filieres.length ? ` (${filieres.join(', ')})` : ''}`,
      count: promptCount,
    });
  }, [quizCourse, promptCount]);

  React.useEffect(() => setPromptCopied(false), [quizPrompt]);

  const copyQuizPrompt = async () => {
    try {
      await navigator.clipboard.writeText(quizPrompt);
      setPromptCopied(true);
    } catch {
      // Presse-papiers refusé : on sélectionne le texte pour un Ctrl+C manuel.
      promptRef.current?.select();
    }
  };

  const filiereRequirement = getFiliereRequirement(formData);
  const showFiliereField = shouldShowFiliereField(formData);
  const filteredCourses = React.useMemo(
    () =>
      courses.filter((course) => {
        if (formData.cycleId && course.cycleId !== formData.cycleId) {
          return false;
        }

        if (formData.levelId && course.levelId !== formData.levelId) {
          return false;
        }

        if (formData.filiereId && !matchesFiliere(course, formData.filiereId)) {
          return false;
        }

        return true;
      }),
    [courses, formData.cycleId, formData.filiereId, formData.levelId]
  );

  const handleCourseChange = (courseId: string) => {
    const selectedCourse = courses.find((course) => course.id === courseId);

    if (!selectedCourse) {
      setFormData((current) => ({ ...current, courseId: '', chapterId: '' }));
      return;
    }

    setFormData((current) => ({
      ...current,
      cycleId: selectedCourse.cycleId,
      levelId: selectedCourse.levelId,
      filiereId: getFiliereIds(selectedCourse)[0] || '',
      filiereIds: getFiliereIds(selectedCourse),
      chapterId: '',
      courseId: selectedCourse.id,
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
      setValidationError('Sélectionne le cours correspondant avant d’enregistrer la ressource.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    let quizTitle = '';
    let quizJson = '';
    if (isQuiz) {
      const parsedQuiz = parseQuizJson(formData.quizJson);
      if (!parsedQuiz.ok) {
        setValidationError('Le jeu QCM n’est pas valide : corrige les erreurs indiquées sous « Données du jeu (JSON) ».');
        setIsSaving(false);
        submitLockRef.current = false;
        return;
      }
      quizTitle = parsedQuiz.quiz.title;
      // Le jeu seul, sans balises ```json ni texte autour.
      quizJson = parsedQuiz.json;
    }

    try {
      const normalizedExternalUrl = normalizeExternalFileUrl(formData.externalUrl || '');
      // Un jeu QCM n'a pas de fichier : il est rattaché au cours, en version commune (« tous »).
      const quizFields = isQuiz
        ? {
            title: formData.title.trim() || quizTitle,
            quizJson,
            category: '' as const,
            audience: 'tous' as const,
            externalUrl: '',
            fileUrl: '',
            imageUrl: '',
            filePath: '',
            size: '',
            pdfUrl: '',
            wordUrl: '',
            latexUrl: '',
          }
        : { quizJson: '' };

      await resourceService.saveResource(id || null, {
        ...formData,
        cycleId: selectedCourse.cycleId,
        levelId: selectedCourse.levelId,
        filiereId: getFiliereIds(selectedCourse)[0] || '',
        filiereIds: getFiliereIds(selectedCourse),
        chapterId: '',
        courseId: selectedCourse.id,
        externalUrl: normalizedExternalUrl,
        fileUrl: normalizedExternalUrl ? '' : formData.fileUrl,
        imageUrl: normalizedExternalUrl ? '' : formData.imageUrl,
        filePath: normalizedExternalUrl ? '' : formData.filePath,
        size: normalizedExternalUrl ? '' : formData.size,
        category: formData.category || '',
        audience: formData.category ? formData.audience || 'tous' : '',
        pdfUrl: normalizeExternalFileUrl(formData.pdfUrl || ''),
        wordUrl: normalizeExternalFileUrl(formData.wordUrl || ''),
        latexUrl: normalizeExternalFileUrl(formData.latexUrl || ''),
        ...quizFields,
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
        <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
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
            className="p-2 hover:bg-surface-strong rounded-xl transition-all text-text-secondary hover:text-primary"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">{id ? 'Modifier la ressource' : 'Ajouter une ressource'}</h1>
            <p className="text-text-secondary mt-1">Chaque ressource doit être rattachée au cours correspondant.</p>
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
              required={!isQuiz}
              placeholder={isQuiz ? 'Vide : titre repris du JSON' : undefined}
              value={formData.title}
              onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Type</label>
            <select
              value={formData.type}
              onChange={(event) => setFormData((current) => ({ ...current, type: event.target.value as Resource['type'] }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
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
          <label className="text-sm font-bold text-text-primary">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
              Filière {showFiliereField ? (filiereRequirement === 'required' ? '(requise)' : '(optionnelle)') : ''}
            </label>
            <select
              value={formData.filiereId}
              disabled={!showFiliereField}
              onChange={(event) => setFormData((current) => ({ ...current, filiereId: event.target.value, filiereIds: [], courseId: '' }))}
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {!isQuiz ? (
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Lien public web (ancien format)</label>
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
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-text-tertiary">Recommandé: colle un lien public web. Les uploads sont désactivés.</p>
          </div>
          ) : null}

          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Statut</label>
            <select
              value={formData.status}
              onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Resource['status'] }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </div>
        </div>


        {isQuiz ? (
        <div className="pt-6 border-t border-border-light space-y-4">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Jeu QCM</h2>
            <p className="text-xs text-text-tertiary mt-1">
              Le jeu est rattaché au cours choisi ci-dessus, en version commune (élève et professeur). Dans chaque question,
              le premier choix est la bonne réponse : le site mélange l’ordre à l’affichage. Textes en Markdown, LaTeX entre $...$.
            </p>
          </div>
          <details className="rounded-2xl border border-border-light bg-surface-muted p-4">
            <summary className="cursor-pointer text-sm font-bold text-text-primary">Prompt pour créer les jeux avec une IA</summary>
            <div className="mt-3 space-y-3">
              <p className="text-xs text-text-tertiary">
                Donne ce prompt à l’IA avec le cours et la série d’exercices. Elle répond par deux blocs JSON (« Réviser le cours »,
                puis « S’exercer ») : colle chaque bloc dans une ressource « Jeu QCM » à part, car le site gère un jeu par ressource.
                Chaque jeu est une banque : l’élève reçoit 15 questions par partie, d’abord celles qu’il n’a pas encore vues.{' '}
                {quizCourse
                  ? 'La leçon et le niveau sont repris du cours choisi.'
                  : 'Choisis le cours ci-dessus pour remplir la leçon et le niveau.'}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="quiz-prompt-count" className="text-xs font-bold text-text-primary">Questions par jeu</label>
                <select
                  id="quiz-prompt-count"
                  value={promptCount}
                  onChange={(event) => setPromptCount(Number(event.target.value) as QuizPromptCount)}
                  className="px-3 py-2 bg-surface border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  {QUIZ_PROMPT_COUNTS.map((count) => (
                    <option key={count} value={count}>{count}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void copyQuizPrompt()}
                  className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
                >
                  {promptCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {promptCopied ? 'Prompt copié' : 'Copier le prompt'}
                </button>
              </div>
              <textarea
                ref={promptRef}
                readOnly
                rows={10}
                aria-label="Prompt pour créer les jeux QCM"
                value={quizPrompt}
                className="w-full px-4 py-3 bg-surface border border-border-light rounded-xl text-xs leading-relaxed font-mono outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </details>
          <div className="space-y-2">
            <label htmlFor="resource-quiz-json" className="text-sm font-bold text-text-primary">Données du jeu (JSON)</label>
            <textarea
              id="resource-quiz-json"
              rows={18}
              spellCheck={false}
              value={formData.quizJson || ''}
              onChange={(event) => setFormData((current) => ({ ...current, quizJson: event.target.value }))}
              placeholder={QUIZ_JSON_PLACEHOLDER}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-xs leading-relaxed font-mono outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {quizCheck ? (
            quizCheck.ok ? (
              <div role="status" className="rounded-2xl border border-success/30 bg-success-soft p-4 space-y-1">
                <p className="text-sm font-bold text-success">JSON valide — aperçu du jeu</p>
                <p className="text-sm text-text-primary">
                  <span className="font-bold">{quizCheck.quiz.title}</span> · {describeQuizContent(quizCheck.quiz)} ·{' '}
                  {QUIZ_MODE_LABELS[quizCheck.quiz.mode]}
                </p>
              </div>
            ) : (
              <div role="alert" className="rounded-2xl border border-error/30 bg-error-soft p-4 space-y-2">
                <p className="text-sm font-bold text-error">Le JSON contient des erreurs</p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-text-primary">
                  {(quizCheck.ok === false ? quizCheck.errors : []).map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            )
          ) : null}
        </div>
        ) : (
        <div className="pt-6 border-t border-border-light space-y-6">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Documents de la leçon</h2>
            <p className="text-xs text-text-tertiary mt-1">
              Choisis une catégorie pour afficher ce document dans le tableau de la leçon, avec ses liens PDF, Word et LaTeX.
            </p>
            <p className="text-xs text-text-tertiary mt-1">
              Exercices : mets l’énoncé dans « Exercices… » et le corrigé dans « …corrigés », avec le même titre terminé par
              « – Énoncés » et « – Corrigé » (ex. « Continuité – Série 1 – Énoncés »). Le site les affiche côte à côte.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="resource-category" className="text-sm font-bold text-text-primary">Catégorie</label>
              <select
                id="resource-category"
                value={formData.category || ''}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, category: event.target.value as Resource['category'] }))
                }
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="">Non classé (ancien format)</option>
                {DOCUMENT_CATEGORY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="resource-audience" className="text-sm font-bold text-text-primary">Version</label>
              <select
                id="resource-audience"
                value={formData.audience || 'tous'}
                disabled={!formData.category}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, audience: event.target.value as Resource['audience'] }))
                }
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
              >
                {DOCUMENT_AUDIENCE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {([
              { key: 'pdfUrl', label: 'Lien PDF' },
              { key: 'wordUrl', label: 'Lien Word' },
              { key: 'latexUrl', label: 'Lien LaTeX' },
            ] as const).map((field) => (
              <div key={field.key} className="space-y-2">
                <label htmlFor={`resource-${field.key}`} className="text-sm font-bold text-text-primary">{field.label}</label>
                <input
                  id={`resource-${field.key}`}
                  type="url"
                  value={formData[field.key] || ''}
                  disabled={!formData.category}
                  onChange={(event) => setFormData((current) => ({ ...current, [field.key]: event.target.value }))}
                  onBlur={(event) => {
                    const normalizedUrl = normalizeExternalFileUrl(event.target.value);
                    setFormData((current) => ({ ...current, [field.key]: normalizedUrl }));
                  }}
                  placeholder="https://... ou partage Google Drive"
                  className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
                />
              </div>
            ))}
          </div>
        </div>

        )}

        <p className="text-xs text-text-secondary">Mode liens uniquement actif pour les ressources.</p>
      </div>
    </form>
  );
};

export default ResourceForm;
