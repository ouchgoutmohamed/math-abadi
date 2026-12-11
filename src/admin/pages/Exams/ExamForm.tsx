import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import {
  ExamDocumentsEditor,
  emptyExamLinks,
  examDocumentsFromLinks,
  examLinksFromDocuments,
  type ExamLinks,
} from '../../components/ExamDocumentsEditor';
import { getExamDocuments, getLegacyExamLinks } from '../../../lib/examDocuments';
import { EXAM_SCOPE_OPTIONS, MOROCCO_REGIONS, getExamScope } from '../../../data/examRegions';
import { EXAM_SESSION_OPTIONS, type ExamCategory } from '../../types';
import { EXAM_CATEGORIES } from '../../../lib/examCategories';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import { examService } from '../../../lib/firestore';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevels,
  getFiliereIds,
  getFiliereRequirement,
  sanitizeAcademicSelection,
  shouldShowFiliereField,
} from '../../../data/academicConfig';
import type { Exam } from '../../types';

const cycles = getAcademicCycles();
const defaultSelection = sanitizeAcademicSelection({
  cycleId: cycles[0]?.id || '',
  levelId: getAcademicLevels(cycles[0]?.id)[0]?.id || '',
  filiereId: '',
});

const ExamForm = ({ category = 'national' }: { category?: ExamCategory }) => {
  const config = EXAM_CATEGORIES[category];
  const isNational = category === 'national';
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [examLinks, setExamLinks] = React.useState<ExamLinks>(emptyExamLinks());
  const [formData, setFormData] = React.useState<Omit<Exam, 'id'>>({
    title: '',
    description: '',
    status: 'draft',
    cycleId: defaultSelection.cycleId || '',
    levelId: defaultSelection.levelId || '',
    filiereId: '',
    filiereIds: [],
    year: new Date().getFullYear(),
    session: 'normale',
    subject: 'Mathématiques',
    subjectId: '',
    category,
    organizer: '',
    fileUrl: '',
    correctionUrl: '',
    filePath: '',
    correctionPath: '',
    scope: 'national',
    region: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) {
          return;
        }

        const exam = await examService.getExam(id);
        if (!exam) {
          setError('Examen introuvable.');
          return;
        }

        const selection = sanitizeAcademicSelection({
          cycleId: exam.cycleId,
          levelId: exam.levelId,
          filiereId: exam.filiereId || '',
          filiereIds: exam.filiereIds || [],
        });

        setFormData({
          title: exam.title || '',
          description: exam.description || '',
          status: exam.status || 'draft',
          cycleId: selection.cycleId || defaultSelection.cycleId || '',
          levelId: selection.levelId || defaultSelection.levelId || '',
          filiereId: selection.filiereId || '',
          filiereIds: selection.filiereIds || [],
          subjectId: exam.subjectId || '',
          year: exam.year || new Date().getFullYear(),
          session: exam.session || 'normale',
          subject: exam.subject || 'Mathématiques',
          category: exam.category || category,
          organizer: exam.organizer || '',
          fileUrl: exam.fileUrl || '',
          correctionUrl: exam.correctionUrl || '',
          filePath: exam.filePath || '',
          correctionPath: exam.correctionPath || '',
          scope: getExamScope(exam),
          region: exam.region || '',
          createdAt: exam.createdAt,
          updatedAt: exam.updatedAt,
        });
        setExamLinks(examLinksFromDocuments(getExamDocuments(exam)));
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire examen.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = React.useMemo(() => getAcademicLevels(formData.cycleId), [formData.cycleId]);
  const filteredFilieres = React.useMemo(() => getAcademicFilieres(formData.levelId), [formData.levelId]);
  // Olympiades et concours : la filière est facultative (un concours vise souvent plusieurs filières).
  const filiereRequirement = isNational ? getFiliereRequirement(formData) : shouldShowFiliereField(formData) ? 'optional' : 'hidden';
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
      }));
    }
  }, [formData.cycleId, formData.filiereId, formData.filiereIds, formData.levelId, isFetching, selectedFiliereIds]);

  const handleFiliereChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextIds = Array.from(event.currentTarget.selectedOptions, (option) => option.value);

    setFormData((current) => ({
      ...current,
      filiereId: nextIds[0] || '',
      filiereIds: nextIds,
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

    if (!formData.cycleId) {
      setValidationError('Sélectionne un cycle avant d’enregistrer l’examen.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    if (!formData.levelId) {
      setValidationError('Sélectionne un niveau avant d’enregistrer l’examen.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    const savedFiliereIds = showFiliereField ? selectedFiliereIds : [];

    if (filiereRequirement === 'required' && savedFiliereIds.length === 0) {
      setValidationError('Sélectionne au moins une filière pour ce niveau avant d’enregistrer l’examen.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const documents = examDocumentsFromLinks(examLinks);
      // « Sujet » et « Corrigé » restent remplis pour les listes qui n'ont qu'un bouton.
      const { fileUrl, correctionUrl } = getLegacyExamLinks(documents);

      await examService.saveExam(id || null, {
        ...formData,
        filiereId: savedFiliereIds[0] || '',
        filiereIds: savedFiliereIds,
        subject: formData.subject || 'Mathématiques',
        category,
        organizer: isNational ? '' : (formData.organizer || '').trim(),
        scope: isNational ? formData.scope || 'national' : 'national',
        region: isNational && formData.scope === 'regional' ? formData.region || '' : '',
        fileUrl,
        filePath: '',
        correctionUrl,
        correctionPath: '',
        documents,
      });
      navigate(config.adminPath);
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de l’examen a échoué.');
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
    return <AdminErrorState message={error} onRetry={() => navigate(config.adminPath)} />;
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
            <h1 className="text-3xl font-bold text-text-primary">{id ? `Modifier un ${config.itemLabel}` : config.addLabel}</h1>
            <p className="text-text-secondary mt-1">Publiez sujets et corrections avec les bons rattachements académiques.</p>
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
          {!isNational ? (
            <div className="space-y-2">
              <label htmlFor="exam-organizer" className="text-sm font-bold text-text-primary">{config.organizerLabel}</label>
              <input
                id="exam-organizer"
                type="text"
                value={formData.organizer || ''}
                onChange={(event) => setFormData((current) => ({ ...current, organizer: event.target.value }))}
                placeholder={config.organizerPlaceholder}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <label htmlFor="exam-session" className="text-sm font-bold text-text-primary">Session</label>
              <select
                id="exam-session"
                value={formData.session}
                onChange={(event) => setFormData((current) => ({ ...current, session: event.target.value as Exam['session'] }))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                {EXAM_SESSION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {isNational ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label htmlFor="exam-scope" className="text-sm font-bold text-text-primary">Type d’examen</label>
              <select
                id="exam-scope"
                value={formData.scope || 'national'}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, scope: event.target.value as Exam['scope'], region: '' }))
                }
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                {EXAM_SCOPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            {formData.scope === 'regional' ? (
              <div className="space-y-2">
                <label htmlFor="exam-region" className="text-sm font-bold text-text-primary">Région</label>
                <select
                  id="exam-region"
                  required
                  value={formData.region || ''}
                  onChange={(event) => setFormData((current) => ({ ...current, region: event.target.value }))}
                  className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Choisir une région</option>
                  {MOROCCO_REGIONS.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Description</label>
          <textarea
            rows={4}
            value={formData.description}
            onChange={(event) => setFormData((current) => ({ ...current, description: event.target.value }))}
            className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none resize-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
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
          <div className="space-y-2 md:col-span-2">
            <label htmlFor="exam-filieres" className="text-sm font-bold text-text-primary">
              Filières {showFiliereField ? (filiereRequirement === 'required' ? '(au moins une requise)' : '(optionnelles)') : ''}
            </label>
            {showFiliereField ? (
              <select
                id="exam-filieres"
                multiple
                value={selectedFiliereIds}
                onChange={handleFiliereChange}
                size={Math.max(3, Math.min(filteredFilieres.length, 6))}
                className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
              >
                {filteredFilieres.map((filiere) => (
                  <option key={filiere.id} value={filiere.id}>
                    {filiere.name}
                  </option>
                ))}
              </select>
            ) : (
              <div className="px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm text-text-secondary opacity-60">
                Non applicable
              </div>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-text-primary">Année</label>
            <input
              type="number"
              value={formData.year}
              onChange={(event) => setFormData((current) => ({ ...current, year: Number(event.target.value) || new Date().getFullYear() }))}
              className="w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        <ExamDocumentsEditor links={examLinks} onChange={setExamLinks} />

        <div className="space-y-2">
          <label className="text-sm font-bold text-text-primary">Statut</label>
          <select
            value={formData.status}
            onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Exam['status'] }))}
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

export default ExamForm;
