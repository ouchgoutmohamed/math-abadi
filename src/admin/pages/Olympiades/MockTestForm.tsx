import React from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_LEVELS,
  getOlympiadLevel,
  type OlympiadCompetition,
  type OlympiadLevelId,
} from '../../../data/olympiadConfig';
import { parseMockTestExercisesJson } from '../../../lib/olympiadMockTest';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadMockTest, OlympiadTheme } from '../../types';
import { Field, FormHeader, INPUT_CLASS, TEXTAREA_CLASS } from './formParts';

type FormState = Omit<OlympiadMockTest, 'id' | 'exercises'> & { exercisesJson: string };

const EMPTY: FormState = {
  levelId: 'beta',
  number: 1,
  title: '',
  competition: '',
  format: '4 exercices, 2 h 30, sans calculatrice',
  durationMin: 150,
  pointsPerExercise: 7,
  instructions: '',
  exercisesJson: '',
  status: 'draft',
};

const EXAMPLE = '[{"title": "…", "statement": "…", "hints": ["…"], "solution": "…", "grading": "…", "themeId": "…"}]';

const MockTestForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [tests, setTests] = React.useState<OlympiadMockTest[]>([]);
  const [themes, setThemes] = React.useState<OlympiadTheme[]>([]);
  const [isFetching, setIsFetching] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const load = async () => {
      try {
        const [allTests, allThemes] = await Promise.all([
          olympiadService.getMockTests({ includeDrafts: true }),
          olympiadService.getThemes({ includeDrafts: true }),
        ]);
        setTests(allTests);
        setThemes(allThemes);
        if (!id) {
          const next = allTests.filter((test) => test.levelId === EMPTY.levelId).length + 1;
          setForm((current) => ({ ...current, number: next, title: `Test blanc ${getOlympiadLevel(EMPTY.levelId)?.name} n°${next}` }));
          return;
        }
        const test = allTests.find((item) => item.id === id) || (await olympiadService.getMockTest(id));
        if (!test) {
          setError('Test blanc introuvable.');
          return;
        }
        const { exercises, id: _id, ...rest } = test;
        setForm({ ...EMPTY, ...rest, exercisesJson: JSON.stringify(exercises || [], null, 2) });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire du test blanc.');
      } finally {
        setIsFetching(false);
      }
    };
    void load();
  }, [id]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));
  const check = React.useMemo(() => (form.exercisesJson.trim() ? parseMockTestExercisesJson(form.exercisesJson) : null), [form.exercisesJson]);
  const levelThemes = themes.filter((theme) => theme.levelId === form.levelId);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setError('');
    if (!form.title.trim()) {
      setError('Le titre est obligatoire.');
      return;
    }
    if (!check || check.ok === false) {
      setError('Les exercices (JSON) sont vides ou invalides.');
      return;
    }
    const number = Math.round(Number(form.number));
    if (!(number >= 1)) {
      setError('Le numéro doit être un entier supérieur ou égal à 1.');
      return;
    }
    if (tests.some((test) => test.id !== id && test.levelId === form.levelId && test.number === number)) {
      setError('Ce niveau a déjà un test blanc avec ce numéro : son adresse serait la même.');
      return;
    }

    setIsSaving(true);
    try {
      const { exercisesJson, ...rest } = form;
      await olympiadService.saveMockTest(id || null, {
        ...rest,
        number,
        title: form.title.trim(),
        format: form.format.trim(),
        instructions: form.instructions?.trim() || '',
        durationMin: Math.max(1, Math.round(Number(form.durationMin)) || 0),
        pointsPerExercise: Math.max(1, Math.round(Number(form.pointsPerExercise)) || 0),
        exercises: check.exercises,
      });
      navigate('/admin/olympiades-tests-blancs');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde du test blanc a échoué.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-[320px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-text-primary animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      <FormHeader
        title={id ? 'Modifier le test blanc' : 'Ajouter un test blanc'}
        description="Format de l’épreuve (à vérifier chaque année), consignes et exercices avec indications, correction et barème."
        isSaving={isSaving}
      />

      {error ? <AdminErrorState message={error} /> : null}

      <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Field label="Titre" htmlFor="mock-title" className="md:col-span-2">
            <input id="mock-title" required value={form.title} onChange={(event) => update('title', event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Niveau" htmlFor="mock-level">
            <select id="mock-level" value={form.levelId} onChange={(event) => update('levelId', event.target.value as OlympiadLevelId)} className={INPUT_CLASS}>
              {OLYMPIAD_LEVELS.map((level) => (
                <option key={level.id} value={level.id}>{level.name} ({level.classes})</option>
              ))}
            </select>
          </Field>
          <Field label="Numéro" htmlFor="mock-number" hint="Adresse : /olympiades/tests-blancs/niveau/numéro">
            <input id="mock-number" type="number" min={1} value={form.number} onChange={(event) => update('number', Number(event.target.value))} className={INPUT_CLASS} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Field label="Format affiché" htmlFor="mock-format" className="md:col-span-2" hint="Suivre le règlement officiel de l’édition en cours.">
            <input id="mock-format" value={form.format} onChange={(event) => update('format', event.target.value)} className={INPUT_CLASS} />
          </Field>
          <Field label="Durée (minutes)" htmlFor="mock-duration">
            <input id="mock-duration" type="number" min={1} value={form.durationMin} onChange={(event) => update('durationMin', Number(event.target.value))} className={INPUT_CLASS} />
          </Field>
          <Field label="Points par exercice" htmlFor="mock-points">
            <input id="mock-points" type="number" min={1} max={20} value={form.pointsPerExercise} onChange={(event) => update('pointsPerExercise', Number(event.target.value))} className={INPUT_CLASS} />
          </Field>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Field label="Compétition visée" htmlFor="mock-competition">
            <select id="mock-competition" value={form.competition || ''} onChange={(event) => update('competition', event.target.value as OlympiadCompetition | '')} className={INPUT_CLASS}>
              <option value="">—</option>
              {(Object.entries(OLYMPIAD_COMPETITIONS) as Array<[OlympiadCompetition, string]>).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Statut" htmlFor="mock-status">
            <select id="mock-status" value={form.status} onChange={(event) => update('status', event.target.value as FormState['status'])} className={INPUT_CLASS}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>

        <Field label="Consignes (Markdown, LaTeX entre $…$)" htmlFor="mock-instructions">
          <textarea id="mock-instructions" rows={3} value={form.instructions || ''} onChange={(event) => update('instructions', event.target.value)} className={INPUT_CLASS} />
        </Field>

        <Field
          label="Exercices (JSON)"
          htmlFor="mock-exercises"
          hint={
            <>
              Champs : <code>statement</code> et <code>solution</code> obligatoires ; <code>title</code>, <code>hints</code> (0 à 3),{' '}
              <code>grading</code> (barème), <code>themeId</code> (thème à revoir). Thèmes du niveau :{' '}
              {levelThemes.length ? levelThemes.map((theme) => `${theme.title} = ${theme.id}`).join(' · ') : 'aucun'}.
            </>
          }
        >
          <textarea
            id="mock-exercises"
            rows={14}
            spellCheck={false}
            value={form.exercisesJson}
            onChange={(event) => update('exercisesJson', event.target.value)}
            placeholder={EXAMPLE}
            className={TEXTAREA_CLASS}
          />
        </Field>
        {check && check.ok === false ? (
          <ul role="alert" className="list-disc pl-5 text-sm text-error space-y-1">
            {check.errors.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ) : null}
        {check?.ok ? (
          <p role="status" className="text-sm text-success font-bold">
            JSON valide : {check.exercises.length} exercice(s) —{' '}
            {check.exercises.map((exercise, index) => exercise.title || `Exercice ${index + 1}`).join(' · ')}.
          </p>
        ) : null}
      </div>
    </form>
  );
};

export default MockTestForm;
