import React from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { ExerciseCard } from '../../../components/olympiades/ExerciseCard';
import { olympiadService } from '../../../lib/firestore';
import {
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_SERIES_TYPE_ORDER,
  OLYMPIAD_STARS,
  getOlympiadLevel,
  isOlympiadSeriesType,
  starsLabel,
  type OlympiadCompetition,
  type OlympiadSeriesType,
  type OlympiadStars,
} from '../../../data/olympiadConfig';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadExercise, OlympiadTheme } from '../../types';
import { Field, FormHeader, INPUT_CLASS, TEXTAREA_CLASS } from './formParts';

type FormState = Omit<OlympiadExercise, 'id' | 'levelId' | 'domain' | 'hints'> & { hints: [string, string, string] };

const EMPTY: FormState = {
  themeId: '',
  seriesType: 'entrainement',
  order: 1,
  title: '',
  stars: 2,
  statement: '',
  hints: ['', '', ''],
  solution: '',
  teacherSolution: '',
  grading: '',
  commonMistakes: '',
  durationMin: 0,
  competition: '',
  year: 0,
  sourceUrl: '',
  status: 'draft',
};

const HINT_LABELS = ['Indication 1 — piste', 'Indication 2 — étape clé', 'Indication 3 — presque la solution'];

const OlympiadExerciseForm = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [themes, setThemes] = React.useState<OlympiadTheme[]>([]);
  const [siblings, setSiblings] = React.useState<OlympiadExercise[]>([]);
  const [isFetching, setIsFetching] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    const load = async () => {
      try {
        const [themeData, exerciseData] = await Promise.all([
          olympiadService.getThemes({ includeDrafts: true }),
          olympiadService.getExercises({ includeDrafts: true }),
        ]);
        setThemes(themeData);
        setSiblings(exerciseData);
        if (!id) {
          const themeId = searchParams.get('theme') || '';
          const seriesParam = searchParams.get('serie');
          const seriesType: OlympiadSeriesType = isOlympiadSeriesType(seriesParam) ? seriesParam : EMPTY.seriesType;
          const order = exerciseData.filter((item) => item.themeId === themeId && item.seriesType === seriesType).length + 1;
          setForm({ ...EMPTY, themeId: themeData.some((theme) => theme.id === themeId) ? themeId : '', seriesType, order });
          return;
        }
        const exercise = exerciseData.find((item) => item.id === id) || (await olympiadService.getExercise(id));
        if (!exercise) {
          setError('Exercice introuvable.');
          return;
        }
        const { id: _id, levelId: _level, domain: _domain, hints, ...rest } = exercise;
        const padded = [...(hints || []), '', '', ''].slice(0, 3) as [string, string, string];
        setForm({ ...EMPTY, ...rest, hints: padded });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger le formulaire de l’exercice.');
      } finally {
        setIsFetching(false);
      }
    };
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));
  const theme = themes.find((item) => item.id === form.themeId);
  const showSource = form.seriesType === 'annale' || form.seriesType === 'test-blanc' || form.seriesType === 'defi';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    setError('');
    if (!theme) {
      setError('Choisis le thème de l’exercice.');
      return;
    }
    if (!form.statement.trim() || !form.solution.trim()) {
      setError('L’énoncé et la correction sont obligatoires.');
      return;
    }
    if (form.sourceUrl && !/^https?:\/\//.test(form.sourceUrl.trim())) {
      setError('Le lien du sujet officiel doit commencer par https://');
      return;
    }

    setIsSaving(true);
    try {
      await olympiadService.saveExercise(id || null, {
        ...form,
        levelId: theme.levelId,
        domain: theme.domain,
        title: form.title?.trim() || '',
        statement: form.statement.trim(),
        solution: form.solution.trim(),
        hints: form.hints.map((hint) => hint.trim()).filter(Boolean),
        order: Number(form.order) || 1,
        durationMin: Number(form.durationMin) || 0,
        year: Number(form.year) || 0,
        sourceUrl: form.sourceUrl?.trim() || '',
      });
      navigate(`/admin/olympiades-exercices?theme=${theme.id}`);
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde de l’exercice a échoué.');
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

  const nextOrder = (themeId: string, seriesType: OlympiadSeriesType) =>
    siblings.filter((item) => item.themeId === themeId && item.seriesType === seriesType && item.id !== id).length + 1;

  const preview: OlympiadExercise = {
    ...form,
    id: id || 'apercu',
    levelId: theme?.levelId || 'beta',
    domain: theme?.domain || 'algebre',
    hints: form.hints.filter((hint) => hint.trim()),
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-6xl mx-auto">
      <FormHeader
        title={id ? 'Modifier l’exercice' : 'Ajouter un exercice olympique'}
        description="Énoncé, indications progressives et correction : chaque couche s’ouvre séparément sur le site."
        isSaving={isSaving}
      />

      {error ? <AdminErrorState message={error} /> : null}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
        <div className="bg-surface p-6 md:p-8 rounded-3xl border border-border shadow-sm space-y-6">
          <Field label="Thème" htmlFor="exercise-theme">
            <select
              id="exercise-theme"
              required
              value={form.themeId}
              onChange={(event) => setForm((current) => ({ ...current, themeId: event.target.value, order: id ? current.order : nextOrder(event.target.value, current.seriesType) }))}
              className={INPUT_CLASS}
            >
              <option value="">Choisir un thème</option>
              {themes.map((item) => (
                <option key={item.id} value={item.id}>
                  {getOlympiadLevel(item.levelId)?.name} · {item.title}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Field label="Type" htmlFor="exercise-type" className="col-span-2">
              <select
                id="exercise-type"
                value={form.seriesType}
                onChange={(event) => {
                  const seriesType = event.target.value as OlympiadSeriesType;
                  setForm((current) => ({ ...current, seriesType, order: id ? current.order : nextOrder(current.themeId, seriesType) }));
                }}
                className={INPUT_CLASS}
              >
                {OLYMPIAD_SERIES_TYPE_ORDER.map((type) => (
                  <option key={type} value={type}>{OLYMPIAD_DOCUMENT_TYPES[type].label}</option>
                ))}
              </select>
            </Field>
            <Field label="Numéro" htmlFor="exercise-order">
              <input id="exercise-order" type="number" min={1} value={form.order} onChange={(event) => update('order', Number(event.target.value))} className={INPUT_CLASS} />
            </Field>
            <Field label="Difficulté" htmlFor="exercise-stars">
              <select id="exercise-stars" value={form.stars} onChange={(event) => update('stars', Number(event.target.value) as OlympiadStars)} className={INPUT_CLASS}>
                {OLYMPIAD_STARS.map((stars) => (
                  <option key={stars} value={stars}>{starsLabel(stars)}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label="Titre court (facultatif)" htmlFor="exercise-title" className="md:col-span-2">
              <input id="exercise-title" value={form.title || ''} onChange={(event) => update('title', event.target.value)} className={INPUT_CLASS} />
            </Field>
            <Field label="Durée (min)" htmlFor="exercise-duration">
              <input id="exercise-duration" type="number" min={0} value={form.durationMin || 0} onChange={(event) => update('durationMin', Number(event.target.value))} className={INPUT_CLASS} />
            </Field>
          </div>

          <Field label="1. Énoncé" htmlFor="exercise-statement" hint="Markdown ; LaTeX entre $…$ (ou $$…$$ pour une formule centrée).">
            <textarea id="exercise-statement" rows={6} value={form.statement} onChange={(event) => update('statement', event.target.value)} className={TEXTAREA_CLASS} />
          </Field>

          <fieldset className="space-y-3">
            <legend className="text-sm font-bold text-text-primary">2. Indications (de 0 à 3, ouvertes une par une)</legend>
            {HINT_LABELS.map((label, index) => (
              <Field key={label} label={label} htmlFor={`exercise-hint-${index}`}>
                <textarea
                  id={`exercise-hint-${index}`}
                  rows={2}
                  value={form.hints[index]}
                  onChange={(event) => {
                    const hints = [...form.hints] as FormState['hints'];
                    hints[index] = event.target.value;
                    update('hints', hints);
                  }}
                  className={TEXTAREA_CLASS}
                />
              </Field>
            ))}
          </fieldset>

          <Field label="3. Correction (élève)" htmlFor="exercise-solution">
            <textarea id="exercise-solution" rows={6} value={form.solution} onChange={(event) => update('solution', event.target.value)} className={TEXTAREA_CLASS} />
          </Field>

          <div className="rounded-2xl border border-border-light bg-surface-muted p-4 space-y-4">
            <p className="text-sm font-bold text-text-primary">Version professeur (non affichée sur la page de l’élève)</p>
            <Field label="Corrigé détaillé" htmlFor="exercise-teacher">
              <textarea id="exercise-teacher" rows={4} value={form.teacherSolution || ''} onChange={(event) => update('teacherSolution', event.target.value)} className={TEXTAREA_CLASS} />
            </Field>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Barème" htmlFor="exercise-grading">
                <textarea id="exercise-grading" rows={3} value={form.grading || ''} onChange={(event) => update('grading', event.target.value)} className={TEXTAREA_CLASS} />
              </Field>
              <Field label="Erreurs fréquentes" htmlFor="exercise-mistakes">
                <textarea id="exercise-mistakes" rows={3} value={form.commonMistakes || ''} onChange={(event) => update('commonMistakes', event.target.value)} className={TEXTAREA_CLASS} />
              </Field>
            </div>
          </div>

          {showSource ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Field label="Compétition" htmlFor="exercise-competition">
                <select id="exercise-competition" value={form.competition || ''} onChange={(event) => update('competition', event.target.value as OlympiadCompetition | '')} className={INPUT_CLASS}>
                  <option value="">—</option>
                  {(Object.entries(OLYMPIAD_COMPETITIONS) as Array<[OlympiadCompetition, string]>).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </Field>
              <Field label="Année" htmlFor="exercise-year">
                <input id="exercise-year" type="number" min={0} value={form.year || ''} onChange={(event) => update('year', Number(event.target.value))} className={INPUT_CLASS} />
              </Field>
              <Field label="Lien du sujet officiel" htmlFor="exercise-source">
                <input id="exercise-source" type="url" value={form.sourceUrl || ''} onChange={(event) => update('sourceUrl', event.target.value)} placeholder="https://…" className={INPUT_CLASS} />
              </Field>
            </div>
          ) : null}

          <Field label="Statut" htmlFor="exercise-status" className="max-w-xs">
            <select id="exercise-status" value={form.status} onChange={(event) => update('status', event.target.value as FormState['status'])} className={INPUT_CLASS}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>

        <div className="xl:sticky xl:top-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Aperçu (comme sur le site)</p>
          {form.statement.trim() ? (
            <ExerciseCard key={`${form.hints.join('|')}${form.solution}`} exercise={preview} number={Number(form.order) || 1} />
          ) : (
            <p className="rounded-3xl border border-dashed border-border p-8 text-center text-sm text-text-secondary">
              L’aperçu apparaît dès que l’énoncé est saisi.
            </p>
          )}
        </div>
      </div>
    </form>
  );
};

export default OlympiadExerciseForm;
