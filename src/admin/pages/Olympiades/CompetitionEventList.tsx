import React from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import { OLYMPIAD_COMPETITIONS, getOlympiadLevel } from '../../../data/olympiadConfig';
import { EVENT_PHASE_LABELS, eventPhase, formatDateFr, formatDateRange } from '../../../lib/olympiadCalendar';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { CompetitionEvent } from '../../types';
import { StatusPill } from './formParts';

const CompetitionEventList = () => {
  const [events, setEvents] = React.useState<CompetitionEvent[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setEvents(await olympiadService.getEvents({ includeDrafts: true }));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger le calendrier.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (event: CompetitionEvent) => {
    if (!window.confirm(`Supprimer « ${OLYMPIAD_COMPETITIONS[event.competition]} – ${event.title} » ?`)) return;
    try {
      await olympiadService.deleteEvent(event.id);
      setEvents((current) => current.filter((item) => item.id !== event.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Calendrier des compétitions"
        description="Inscriptions et épreuves de l’année, avec le lien officiel. Vérifiez les dates à chaque nouvelle édition."
        actions={
          <Link
            to="/admin/olympiades-calendrier/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter une échéance
          </Link>
        }
      />

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-x-auto">
        {isLoading ? <AdminLoadingState message="Chargement du calendrier..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && events.length === 0 ? <AdminEmptyState message="Aucune échéance pour le moment." /> : null}
        {!isLoading && !error && events.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                {['Échéance', 'Épreuve', 'Inscriptions', 'Vérifié le', 'Statut'].map((label) => (
                  <th key={label} className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">{label}</th>
                ))}
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{OLYMPIAD_COMPETITIONS[event.competition]} – {event.title}</div>
                    <p className="text-xs text-text-secondary mt-1">
                      {event.levels.map((levelId) => getOlympiadLevel(levelId)?.name || levelId).join(' · ')} · {EVENT_PHASE_LABELS[eventPhase(event)]}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDateRange(event.examDate, event.examEndDate)}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">
                    {event.registrationStart || event.registrationEnd
                      ? `${formatDateFr(event.registrationStart) || '…'} → ${formatDateFr(event.registrationEnd) || '…'}`
                      : '—'}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDateFr(event.verifiedAt) || '—'}</td>
                  <td className="px-6 py-4"><StatusPill status={event.status} /></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/admin/olympiades-calendrier/edit/${event.id}`}
                        aria-label={`Modifier « ${event.title} »`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Supprimer « ${event.title} »`}
                        onClick={() => void handleDelete(event)}
                        className="p-2 text-text-tertiary hover:text-error hover:bg-error-soft rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
};

export default CompetitionEventList;
