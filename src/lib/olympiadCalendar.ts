/**
 * Calendrier des olympiades : dates AAAA-MM-JJ (sans heure), comparées comme des chaînes au
 * jour du navigateur. Sans dépendance au navigateur : sert aussi au rendu serveur.
 */
import type { CompetitionEvent } from '../admin/types';

export const OLYMPIAD_CALENDAR_PATH = '/olympiades/calendrier';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value?: string | null): value is string {
  if (!value || !ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Aujourd'hui en AAAA-MM-JJ, dans le fuseau du navigateur (ou du serveur). */
export function todayIso(now = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** « 14 mars 2027 » (sans décalage de fuseau). */
export function formatDateFr(value?: string, withYear = true) {
  if (!isIsoDate(value)) return '';
  return new Date(`${value}T12:00:00Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  });
}

/** « 10 au 20 juillet 2027 », ou une seule date. */
export function formatDateRange(start?: string, end?: string) {
  if (!isIsoDate(end) || end === start || !isIsoDate(start)) return formatDateFr(start);
  // « 4 au 12 mai 2027 », « 28 avril au 3 mai 2027 », « 28 décembre 2026 au 2 janvier 2027 ».
  if (start.slice(0, 7) === end.slice(0, 7)) return `${Number(start.slice(8, 10))} au ${formatDateFr(end)}`;
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${formatDateFr(start, !sameYear)} au ${formatDateFr(end)}`;
}

export type EventPhase = 'inscriptions-a-venir' | 'inscriptions-ouvertes' | 'epreuve-a-venir' | 'en-cours' | 'passe';

/** Où en est l'échéance aujourd'hui. */
export function eventPhase(event: Pick<CompetitionEvent, 'registrationStart' | 'registrationEnd' | 'examDate' | 'examEndDate'>, today = todayIso()): EventPhase {
  const lastDay = isIsoDate(event.examEndDate) ? event.examEndDate : event.examDate;
  if (lastDay < today) return 'passe';
  if (event.examDate <= today) return 'en-cours';
  if (isIsoDate(event.registrationStart) && today < event.registrationStart) return 'inscriptions-a-venir';
  if (isIsoDate(event.registrationEnd) && today <= event.registrationEnd && (!isIsoDate(event.registrationStart) || event.registrationStart <= today)) {
    return 'inscriptions-ouvertes';
  }
  return 'epreuve-a-venir';
}

export const EVENT_PHASE_LABELS: Record<EventPhase, string> = {
  'inscriptions-a-venir': 'Inscriptions bientôt',
  'inscriptions-ouvertes': 'Inscriptions ouvertes',
  'epreuve-a-venir': 'À venir',
  'en-cours': 'En cours',
  passe: 'Passé',
};

/** Échéances à venir d'abord (par date d'épreuve), puis passées (les plus récentes d'abord). */
export function sortCalendar<T extends Pick<CompetitionEvent, 'examDate' | 'examEndDate'>>(events: T[], today = todayIso()) {
  const lastDay = (event: T) => (isIsoDate(event.examEndDate) ? event.examEndDate : event.examDate);
  const upcoming = events.filter((event) => lastDay(event) >= today).sort((left, right) => left.examDate.localeCompare(right.examDate));
  const past = events.filter((event) => lastDay(event) < today).sort((left, right) => right.examDate.localeCompare(left.examDate));
  return { upcoming, past };
}

export interface Deadline<T> {
  event: T;
  kind: 'inscription' | 'epreuve';
  date: string;
}

/** La prochaine date à ne pas manquer : fin d'inscription ou épreuve, la plus proche. */
export function nextDeadline<T extends CompetitionEvent>(events: T[], today = todayIso()): Deadline<T> | null {
  const deadlines: Array<Deadline<T>> = [];
  for (const event of events) {
    if (isIsoDate(event.registrationEnd) && event.registrationEnd >= today && event.registrationEnd < event.examDate) {
      deadlines.push({ event, kind: 'inscription', date: event.registrationEnd });
    }
    if (isIsoDate(event.examDate) && event.examDate >= today) deadlines.push({ event, kind: 'epreuve', date: event.examDate });
  }
  deadlines.sort((left, right) => left.date.localeCompare(right.date));
  return deadlines[0] || null;
}

/** Nombre de jours entre aujourd'hui et une date. */
export function daysUntil(date: string, today = todayIso()) {
  return Math.round((Date.parse(`${date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86_400_000);
}
