import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { EXAM_SESSION_OPTIONS } from '../../types';
import { normalizeExternalFileUrl, parseFirebaseErrorMessage } from '../../lib/utils';
import {
  cycleService,
  examService,
  filiereService,
  levelService,
  subjectService,
} from '../../../lib/firestore';
import type { Cycle, Exam, Filiere, Level, Subject } from '../../types';

const ExamForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [filieres, setFilieres] = React.useState<Filiere[]>([]);
  const [subjects, setSubjects] = React.useState<Subject[]>([]);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isFetching, setIsFetching] = React.useState(true);
  const [error, setError] = React.useState('');
  const [validationError, setValidationError] = React.useState('');
  const submitLockRef = React.useRef(false);
  const [formData, setFormData] = React.useState<Omit<Exam, 'id'>>({
    title: '',
    description: '',
    status: 'draft',
    cycleId: '',
    levelId: '',
    filiereId: '',
    year: new Date().getFullYear(),
    session: 'normale',
    subject: 'Mathématiques',
    subjectId: '',
    fileUrl: '',
    correctionUrl: '',
    filePath: '',
    correctionPath: '',
  });

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [cycleData, levelData, filiereData, subjectData] = await Promise.all([
          cycleService.getCycles(),
          levelService.getLevels(),
          filiereService.getFilieres(),
          subjectService.getSubjects(),
        ]);
        setCycles(cycleData);
        setLevels(levelData);
        setFilieres(filiereData);
        setSubjects(subjectData);

        if (id) {
          const exam = await examService.getExam(id);
          if (!exam) {
            setError('Examen introuvable.');
            return;
          }
          setFormData({
            title: exam.title || '',
            description: exam.description || '',
            status: exam.status || 'draft',
            cycleId: exam.cycleId || '',
            levelId: exam.levelId || '',
            filiereId: exam.filiereId || '',
            subjectId: exam.subjectId || '',
            year: exam.year || new Date().getFullYear(),
            session: exam.session || 'normale',
            subject: exam.subject || 'Mathématiques',
            fileUrl: exam.fileUrl || '',
            correctionUrl: exam.correctionUrl || '',
            filePath: exam.filePath || '',
            correctionPath: exam.correctionPath || '',
            createdAt: exam.createdAt,
            updatedAt: exam.updatedAt,
          });
        } else {
          const initialCycleId = cycleData[0]?.id || '';
          const initialLevelId = levelData.find((level) => level.cycleId === initialCycleId)?.id || '';
          setFormData((current) => ({ ...current, cycleId: initialCycleId, levelId: initialLevelId }));
        }
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire examen.');
      } finally {
        setIsFetching(false);
      }
    };

    void fetchData();
  }, [id]);

  const filteredLevels = levels.filter((level) => !formData.cycleId || level.cycleId === formData.cycleId);
  const filteredFilieres = filieres.filter((filiere) => !formData.levelId || filiere.levelIds.includes(formData.levelId));

  React.useEffect(() => {
    if (!filteredFilieres.some((filiere) => filiere.id === formData.filiereId)) {
      setFormData((current) => ({ ...current, filiereId: '' }));
    }
  }, [filteredFilieres, formData.filiereId]);

  React.useEffect(() => {
    if (!formData.subjectId && subjects.length > 0) {
      const matchedSubject = subjects.find((subject) => subject.name === formData.subject);
      if (matchedSubject) {
        setFormData((current) => ({ ...current, subjectId: matchedSubject.id }));
      }
    }
  }, [subjects, formData.subject, formData.subjectId]);

  React.useEffect(() => {
    if (!formData.cycleId && cycles[0]) {
      setFormData((current) => ({ ...current, cycleId: cycles[0].id }));
    }
  }, [cycles, formData.cycleId]);

  React.useEffect(() => {
    if (filteredLevels.length === 0) {
      setFormData((current) => ({ ...current, levelId: '', filiereId: '' }));
      return;
    }

    if (!filteredLevels.some((level) => level.id === formData.levelId)) {
      setFormData((current) => ({ ...current, levelId: filteredLevels[0].id, filiereId: '' }));
    }
  }, [filteredLevels, formData.levelId]);

  React.useEffect(() => {
    if (!filteredFilieres.some((filiere) => filiere.id === formData.filiereId)) {
      setFormData((current) => ({ ...current, filiereId: '' }));
    }
  }, [filteredFilieres, formData.filiereId]);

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

    if (!formData.subjectId && subjects.length > 0) {
      setValidationError('Sélectionne une matière avant d’enregistrer l’examen.');
      setIsSaving(false);
      submitLockRef.current = false;
      return;
    }

    try {
      const fileUrl = normalizeExternalFileUrl(formData.fileUrl || '');
      const correctionUrl = normalizeExternalFileUrl(formData.correctionUrl || '');
      const selectedSubject = subjects.find((subject) => subject.id === formData.subjectId);

      await examService.saveExam(id || null, {
        ...formData,
        subject: selectedSubject?.name || formData.subject,
        fileUrl,
        filePath: '',
        correctionUrl,
        correctionPath: '',
      });
      navigate('/admin/exams');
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
        <Loader2 className="w-8 h-8 text-zinc-900 animate-spin" />
      </div>
    );
  }

  if (error && id && !formData.title) {
    return <AdminErrorState message={error} onRetry={() => navigate('/admin/exams')} />;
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
            <h1 className="text-3xl font-bold text-zinc-900">{id ? 'Modifier un examen' : 'Ajouter un examen'}</h1>
            <p className="text-zinc-500 mt-1">Publiez sujets et corrections avec les bons rattachements.</p>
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
            <label className="text-sm font-bold text-zinc-900">Matière</label>
            <select
              value={formData.subjectId}
              onChange={(event) => {
                const selectedSubject = subjects.find((subject) => subject.id === event.target.value);
                setFormData((current) => ({
                  ...current,
                  subjectId: event.target.value,
                  subject: selectedSubject?.name || current.subject,
                }));
              }}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="">Choisir une matière</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
            {subjects.length === 0 ? (
              <p className="text-xs text-amber-700">Crée d’abord une matière dans l’admin pour utiliser ce champ.</p>
            ) : null}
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

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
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
            <label className="text-sm font-bold text-zinc-900">Niveau</label>
            <select
              value={formData.levelId}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  levelId: event.target.value,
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
            <label className="text-sm font-bold text-zinc-900">Filière</label>
            <select
              value={formData.filiereId}
              onChange={(event) => setFormData((current) => ({ ...current, filiereId: event.target.value }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="">Toutes</option>
              {filteredFilieres.map((filiere) => (
                <option key={filiere.id} value={filiere.id}>
                  {filiere.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Année</label>
            <input
              type="number"
              value={formData.year}
              onChange={(event) => setFormData((current) => ({ ...current, year: Number(event.target.value) || new Date().getFullYear() }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-zinc-900">Session</label>
            <select
              value={formData.session}
              onChange={(event) => setFormData((current) => ({ ...current, session: event.target.value as Exam['session'] }))}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
            >
              {EXAM_SESSION_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <label className="text-sm font-bold text-zinc-900">Sujet</label>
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
            onChange={(event) => setFormData((current) => ({ ...current, status: event.target.value as Exam['status'] }))}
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

export default ExamForm;
