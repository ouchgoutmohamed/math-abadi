import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock } from 'lucide-react';
import { OLYMPIAD_COMPETITIONS } from '../../data/olympiadConfig';
import { OLYMPIAD_CALENDAR_PATH, daysUntil, formatDateFr, nextDeadline, todayIso } from '../../lib/olympiadCalendar';
import { useCompetitionEvents } from '../../pages/olympiades/useOlympiadData';

function inDays(days: number) {
  if (days === 0) return 'aujourd’hui';
  if (days === 1) return 'demain';
  return `dans ${days} jours`;
}

/** Bandeau de l'accueil Olympiades : la prochaine date à ne pas manquer, et le lien vers le calendrier. */
export function NextDeadline() {
  const state = useCompetitionEvents();
  const today = todayIso();
  const deadline = state.status === 'ready' ? nextDeadline(state.events, today) : null;

  return (
    <Link
      to={OLYMPIAD_CALENDAR_PATH}
      className="group flex flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl border border-border bg-surface px-5 py-4 hover:border-primary transition-all"
    >
      <span className="w-10 h-10 rounded-2xl bg-info-soft text-info flex items-center justify-center shrink-0">
        <CalendarClock className="w-5 h-5" />
      </span>
      <span className="flex-1 min-w-[200px] text-sm">
        {deadline ? (
          <>
            <span className="block text-xs font-bold uppercase tracking-widest text-text-tertiary">Prochaine échéance</span>
            <span className="font-bold text-text-primary">
              {deadline.kind === 'inscription' ? 'Fin des inscriptions' : 'Épreuve'} · {OLYMPIAD_COMPETITIONS[deadline.event.competition]} — {deadline.event.title}
            </span>
            <span className="text-text-secondary"> : {formatDateFr(deadline.date)} ({inDays(daysUntil(deadline.date, today))})</span>
          </>
        ) : (
          <>
            <span className="block font-bold text-text-primary">Calendrier des compétitions</span>
            <span className="text-text-secondary">Inscriptions, épreuves et liens officiels.</span>
          </>
        )}
      </span>
      <span className="text-sm font-bold text-primary inline-flex items-center gap-1">
        Voir le calendrier <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
      </span>
    </Link>
  );
}
