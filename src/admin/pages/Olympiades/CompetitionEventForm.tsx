import React from 'react';
import { Loader2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminErrorState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import { OLYMPIAD_COMPETITIONS, OLYMPIAD_LEVELS, type OlympiadCompetition, type OlympiadLevelId } from '../../../data/olympiadConfig';
import { isIsoDate, todayIso } from '../../../lib/olympiadCalendar';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { CompetitionEvent } from '../../types';
import { Field, FormHeader, INPUT_CLASS } from './formParts';

type FormState = Omit<CompetitionEvent, 'id'>;

const EMPTY: FormState = {
  competition: 'ministere-regional',
  title: '',
  levels: [],
  registrationStart: '',
  registrationEnd: '',
  examDate: '',
  examEndDate: '',
  location: '',
  officialUrl: '',
  notes: '',
  verifiedAt: todayIso(),
  status: 'draft',
};

/** Contrôles du formulaire, testables à part. Renvoie le premier problème trouvé, ou ''. */
export function validateCompetitionEvent(form: FormState) {
  if (!form.title.trim()) return 'Le titre est obligatoire (par exemple « Épreuve régionale »).';
  if (!form.levels.length) return 'Choisis au moins un niveau.';
  if (!isIsoDate(form.examDate)) return 'La date de l’épreuve est obligatoire.';
  for (const [label, value] of [
    ['fin de l’épreuve', form.examEndDate],
    ['début des inscriptions', form.registrationStart],
    ['fin des inscriptions', form.registrationEnd],
    ['date de vérification', form.verifiedAt],
  ] as const) {
    if (value && !isIsoDate(value)) return `Date invalide : ${label}.`;
  }
  if (form.examEndDate && form.examEndDate < form.examDate) return 'La fin de l’épreuve est avant son début.';
  if (form.registrationStart && form.registrationEnd && form.registrationEnd < form.registrationStart) {
    return 'La fin des inscriptions est avant leur début.';
  }
  if (form.registrationEnd && form.registrationEnd > form.examDate) return 'Les inscriptions se terminent après l’épreuve.';
  if (form.officialUrl && !/^https?:\/\//.test(form.officialUrl.trim())) return 'Le lien officiel doit commencer par http:// ou https://.';
  return '';
}

const CompetitionEventForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = React.useState<FormState>(EMPTY);
  const [isFetching, setIsFetching] = React.useState(Boolean(id));
  const [isSaving, setIsSaving] = React.useState(false);
  const [error, setError] = React.useState('');

  React.useEffect(() => {
    if (!id) return;
    const load = async () => {
      try {
        const event = await olympiadService.getEvent(id);
        if (!event) {
          setError('Échéance introuvable.');
          return;
        }
        const { id: _id, ...rest } = event;
        setForm({ ...EMPTY, ...rest });
      } catch (err) {
        console.error(err);
        setError('Impossible de charger l’échéance.');
      } finally {
        setIsFetching(false);
      }
    };
    void load();
  }, [id]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((current) => ({ ...current, [key]: value }));
  const toggleLevel = (levelId: OlympiadLevelId) =>
    update('levels', form.levels.includes(levelId) ? form.levels.filter((item) => item !== levelId) : [...form.levels, levelId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving) return;
    const problem = validateCompetitionEvent(form);
    setError(problem);
    if (problem) return;

    setIsSaving(true);
    try {
      await olympiadService.saveEvent(id || null, {
        ...form,
        title: form.title.trim(),
        location: form.location?.trim() || '',
        officialUrl: form.officialUrl?.trim() || '',
        notes: form.notes?.trim() || '',
        levels: OLYMPIAD_LEVELS.map((level) => level.id).filter((levelId) => form.levels.includes(levelId)),
      });
      navigate('/admin/olympiades-calendrier');
    } catch (err) {
      console.error(err);
      setError(parseFirebaseErrorMessage(err) || 'La sauvegarde a échoué.');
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

  const dateField = (key: 'examDate' | 'examEndDate' | 'registrationStart' | 'registrationEnd' | 'verifiedAt', label: string, hint?: string) => (
    <Field label={label} htmlFor={`event-${key}`} hint={hint}>
      <input id={`event-${key}`} type="date" value={form[key] || ''} onChange={(event) => update(key, event.target.value)} className={INPUT_CLASS} />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
      <FormHeader
        title={id ? 'Modifier l’échéance' : 'Ajouter une échéance'}
        description="Une ligne du calendrier : une épreuve d’une compétition, ses inscriptions et le lien officiel."
        isSaving={isSaving}
      />

      {error ? <AdminErrorState message={error} /> : null}

      <div className="bg-surface p-8 rounded-3xl border border-border shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Field label="Compétition" htmlFor="event-competition">
            <select id="event-competition" value={form.competition} onChange={(event) => update('competition', event.target.value as OlympiadCompetition)} className={INPUT_CLASS}>
              {(Object.entries(OLYMPIAD_COMPETITIONS) as Array<[OlympiadCompetition, string]>).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="Titre de l’épreuve" htmlFor="event-title" className="md:col-span-2">
            <input id="event-title" value={form.title} onChange={(event) => update('title', event.target.value)} placeholder="Épreuve régionale, finale nationale, 1er tour…" className={INPUT_CLASS} />
          </Field>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-sm font-bold text-text-primary">Niveaux concernés</legend>
          <div className="flex flex-wrap gap-2">
            {OLYMPIAD_LEVELS.map((level) => (
              <label key={level.id} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-border-light bg-surface-muted text-sm cursor-pointer">
                <input type="checkbox" checked={form.levels.includes(level.id)} onChange={() => toggleLevel(level.id)} />
                {level.name} <span className="text-text-tertiary">({level.classes})</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dateField('examDate', 'Date de l’épreuve')}
          {dateField('examEndDate', 'Dernier jour (épreuve sur plusieurs jours)', 'Laisser vide pour une épreuve d’un jour.')}
          {dateField('registrationStart', 'Début des inscriptions')}
          {dateField('registrationEnd', 'Fin des inscriptions')}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Field label="Lieu" htmlFor="event-location">
            <input id="event-location" value={form.location || ''} onChange={(event) => update('location', event.target.value)} placeholder="Dans l’établissement, Rabat, en ligne…" className={INPUT_CLASS} />
          </Field>
          <Field label="Lien officiel" htmlFor="event-url">
            <input id="event-url" type="url" value={form.officialUrl || ''} onChange={(event) => update('officialUrl', event.target.value)} placeholder="https://…" className={INPUT_CLASS} />
          </Field>
        </div>

        <Field label="Remarque (affichée sur la page)" htmlFor="event-notes">
          <textarea id="event-notes" rows={2} value={form.notes || ''} onChange={(event) => update('notes', event.target.value)} className={INPUT_CLASS} />
        </Field>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {dateField('verifiedAt', 'Dates vérifiées le', 'Affiché sous l’échéance : mettre à jour à chaque vérification.')}
          <Field label="Statut" htmlFor="event-status">
            <select id="event-status" value={form.status} onChange={(event) => update('status', event.target.value as FormState['status'])} className={INPUT_CLASS}>
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
          </Field>
        </div>
      </div>
    </form>
  );
};

export default CompetitionEventForm;
