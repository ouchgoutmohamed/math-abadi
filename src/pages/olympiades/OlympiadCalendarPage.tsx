import React, { useMemo, useState } from 'react';
import { CalendarDays, ExternalLink, MapPin } from 'lucide-react';
import { SEO } from '../../components/SEO';
import type { CompetitionEvent } from '../../admin/types';
import { OLYMPIAD_COMPETITIONS, OLYMPIAD_LEVELS, OLYMPIADS_PATH, getOlympiadLevel, type OlympiadLevelId } from '../../data/olympiadConfig';
import {
  EVENT_PHASE_LABELS,
  eventPhase,
  formatDateFr,
  formatDateRange,
  sortCalendar,
  todayIso,
  type EventPhase,
} from '../../lib/olympiadCalendar';
import { cn } from '../../lib/utils';
import { BackLink, OlympiadLoading } from './OlympiadStates';
import { useCompetitionEvents } from './useOlympiadData';

const PHASE_CLASSES: Record<EventPhase, string> = {
  'inscriptions-a-venir': 'bg-info-soft text-info',
  'inscriptions-ouvertes': 'bg-success-soft text-success',
  'epreuve-a-venir': 'bg-primary-soft text-primary',
  'en-cours': 'bg-warning-soft text-warning',
  passe: 'bg-surface-strong text-text-tertiary',
};

function EventCard({ event, today }: { event: CompetitionEvent; today: string }) {
  const phase = eventPhase(event, today);
  const isPast = phase === 'passe';
  const registration =
    event.registrationStart || event.registrationEnd
      ? event.registrationStart && event.registrationEnd
        ? `du ${formatDateRange(event.registrationStart, event.registrationEnd)}`
        : event.registrationEnd
          ? `jusqu’au ${formatDateFr(event.registrationEnd)}`
          : `à partir du ${formatDateFr(event.registrationStart)}`
      : '';

  return (
    <article
      aria-label={`${OLYMPIAD_COMPETITIONS[event.competition]} – ${event.title}`}
      className={cn('rounded-3xl border border-border bg-surface p-5 md:p-6 space-y-3', isPast && 'opacity-60')}
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary">{OLYMPIAD_COMPETITIONS[event.competition]}</p>
          <h3 className="text-lg font-bold text-text-primary">{event.title}</h3>
        </div>
        <span className={cn('px-3 py-1 rounded-full text-xs font-bold', PHASE_CLASSES[phase])}>{EVENT_PHASE_LABELS[phase]}</span>
      </header>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
        <div className="flex items-start gap-2">
          <CalendarDays className="w-4 h-4 mt-0.5 text-text-tertiary shrink-0" />
          <div>
            <dt className="font-bold text-text-primary">Épreuve</dt>
            <dd className="text-text-secondary">{formatDateRange(event.examDate, event.examEndDate)}</dd>
          </div>
        </div>
        {registration ? (
          <div className="flex items-start gap-2">
            <CalendarDays className="w-4 h-4 mt-0.5 text-text-tertiary shrink-0" />
            <div>
              <dt className="font-bold text-text-primary">Inscriptions</dt>
              <dd className="text-text-secondary">{registration}</dd>
            </div>
          </div>
        ) : null}
        {event.location ? (
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 mt-0.5 text-text-tertiary shrink-0" />
            <div>
              <dt className="font-bold text-text-primary">Lieu</dt>
              <dd className="text-text-secondary">{event.location}</dd>
            </div>
          </div>
        ) : null}
      </dl>

      {event.notes ? <p className="text-sm text-text-secondary">{event.notes}</p> : null}

      <footer className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="flex flex-wrap gap-1.5">
          {event.levels.map((levelId) => {
            const level = getOlympiadLevel(levelId);
            return level ? (
              <span key={levelId} className={cn('px-2 py-0.5 rounded-lg text-white font-bold', level.color.solid)}>{level.name}</span>
            ) : null;
          })}
        </span>
        <span className="flex flex-wrap items-center gap-3 text-text-tertiary">
          {event.verifiedAt ? <span>Dates vérifiées le {formatDateFr(event.verifiedAt)}</span> : null}
          {event.officialUrl ? (
            <a href={event.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-primary underline">
              Site officiel <ExternalLink className="w-3 h-3" />
            </a>
          ) : null}
        </span>
      </footer>
    </article>
  );
}

/** /olympiades/calendrier : inscriptions et épreuves de l'année, à venir puis passées. */
const OlympiadCalendarPage = () => {
  const state = useCompetitionEvents();
  const [levelId, setLevelId] = useState<OlympiadLevelId | ''>('');
  const today = todayIso();
  const { upcoming, past } = useMemo(() => {
    const events = state.status === 'ready' ? state.events.filter((event) => !levelId || event.levels.includes(levelId)) : [];
    return sortCalendar(events, today);
  }, [state, levelId, today]);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12">
      <SEO
        title="Calendrier des olympiades de mathématiques"
        description="Dates des olympiades de mathématiques : inscriptions, épreuves, lieux et liens officiels, du collège à l’université (MMC, olympiades nationales, PAMO, IMO, IMC)."
      />
      <div className="max-w-3xl mx-auto space-y-8">
        <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

        <header className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary flex flex-wrap items-baseline gap-x-3">
            Calendrier <span lang="ar" dir="rtl" className="text-2xl md:text-3xl text-text-secondary">رزنامة المباريات</span>
          </h1>
          <p className="text-text-secondary">
            Inscriptions et épreuves de l’année. Les dates changent d’une édition à l’autre : vérifiez toujours sur le site officiel de la compétition.
          </p>
        </header>

        <div role="group" aria-label="Filtrer par niveau" className="flex flex-wrap gap-2">
          {[{ id: '' as const, name: 'Tous les niveaux' }, ...OLYMPIAD_LEVELS].map((level) => (
            <button
              key={level.id || 'tous'}
              type="button"
              aria-pressed={levelId === level.id}
              onClick={() => setLevelId(level.id)}
              className={cn(
                'min-h-[40px] px-4 py-2 rounded-2xl text-sm font-bold border transition-all',
                levelId === level.id ? 'bg-primary text-white border-primary' : 'bg-surface text-text-secondary border-border hover:border-primary'
              )}
            >
              {level.name}
            </button>
          ))}
        </div>

        {state.status === 'loading' ? (
          <OlympiadLoading label="Chargement du calendrier" />
        ) : state.status === 'error' ? (
          <p className="text-error text-sm">Impossible de charger le calendrier pour le moment.</p>
        ) : (
          <>
            <section aria-labelledby="upcoming-title" className="space-y-4">
              <h2 id="upcoming-title" className="text-2xl font-bold text-text-primary">À venir</h2>
              {upcoming.length ? (
                upcoming.map((event) => <EventCard key={event.id} event={event} today={today} />)
              ) : (
                <p className="rounded-3xl border border-dashed border-border p-8 text-center text-text-secondary">
                  Les dates de la prochaine édition seront publiées dès qu’elles seront connues.
                </p>
              )}
            </section>
            {past.length ? (
              <section aria-labelledby="past-title" className="space-y-4">
                <h2 id="past-title" className="text-2xl font-bold text-text-tertiary">Passé</h2>
                {past.map((event) => <EventCard key={event.id} event={event} today={today} />)}
              </section>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
};

export default OlympiadCalendarPage;
