import React from 'react';
import { Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { olympiadService } from '../../../lib/firestore';
import { getOlympiadLevel, olympiadMockTestPath } from '../../../data/olympiadConfig';
import { formatDurationMin } from '../../../lib/olympiadMockTest';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { OlympiadMockTest } from '../../types';
import { StatusPill } from './formParts';

const MockTestList = () => {
  const [tests, setTests] = React.useState<OlympiadMockTest[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setTests(await olympiadService.getMockTests({ includeDrafts: true }));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les tests blancs.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (test: OlympiadMockTest) => {
    if (!window.confirm(`Supprimer le test blanc « ${test.title} » ?`)) return;
    try {
      await olympiadService.deleteMockTest(test.id);
      setTests((current) => current.filter((item) => item.id !== test.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du test blanc a échoué.');
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Tests blancs olympiques"
        description="Sujets chronométrés par niveau, au format de l’épreuve : à vérifier chaque année avec le règlement officiel."
        actions={
          <Link
            to="/admin/olympiades-tests-blancs/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter un test blanc
          </Link>
        }
      />

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-x-auto">
        {isLoading ? <AdminLoadingState message="Chargement des tests blancs..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && tests.length === 0 ? <AdminEmptyState message="Aucun test blanc pour le moment." /> : null}
        {!isLoading && !error && tests.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                {['Test', 'Niveau', 'Format', 'Statut'].map((label) => (
                  <th key={label} className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">{label}</th>
                ))}
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {tests.map((test) => (
                <tr key={test.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">n°{test.number} — {test.title}</div>
                    <p className="text-xs text-text-secondary mt-1">{test.exercises?.length || 0} exercices</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{getOlympiadLevel(test.levelId)?.name || test.levelId}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">
                    {formatDurationMin(test.durationMin)} · {test.pointsPerExercise} pts / exercice
                  </td>
                  <td className="px-6 py-4"><StatusPill status={test.status} /></td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {test.status === 'published' ? (
                        <a
                          href={olympiadMockTestPath(test)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Voir « ${test.title} » sur le site`}
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-primary-soft rounded-lg transition-all"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/olympiades-tests-blancs/edit/${test.id}`}
                        aria-label={`Modifier « ${test.title} »`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        aria-label={`Supprimer « ${test.title} »`}
                        onClick={() => void handleDelete(test)}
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

export default MockTestList;
