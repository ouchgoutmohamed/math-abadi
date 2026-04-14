import React from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { cycleService, levelService } from '../../../lib/firestore';
import { parseFirebaseErrorMessage } from '../../lib/utils';
import type { Cycle, Level } from '../../types';

const CycleList = () => {
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [cyclesData, levelsData] = await Promise.all([cycleService.getCycles(), levelService.getLevels()]);
      setCycles(cyclesData);
      setLevels(levelsData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les cycles pour le moment.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    const linkedLevels = levels.filter((item) => item.cycleId === id).length;
    const message = linkedLevels
      ? `Ce cycle possède encore ${linkedLevels} niveau(x). Confirmer la suppression ?`
      : 'Supprimer ce cycle ?';

    if (!window.confirm(message)) {
      return;
    }

    try {
      await cycleService.deleteCycle(id);
      setCycles((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du cycle a échoué.');
    }
  };

  const filteredCycles = cycles.filter((cycle) =>
    [cycle.name, cycle.description].join(' ').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des cycles"
        description="Administrez les grands blocs pédagogiques comme le collège et le lycée."
        actions={
          <Link
            to="/admin/cycles/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all"
          >
            <Plus className="w-4 h-4" /> Ajouter un cycle
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher un cycle..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des cycles..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredCycles.length === 0 ? (
          <AdminEmptyState message="Aucun cycle trouvé." />
        ) : null}

        {!isLoading && !error && filteredCycles.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Cycle</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Niveaux</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredCycles.map((cycle) => {
                const levelCount = levels.filter((item) => item.cycleId === cycle.id).length;

                return (
                  <tr key={cycle.id} className="hover:bg-zinc-50 transition-all">
                    <td className="px-6 py-4">
                      <div className="font-bold text-zinc-900">{cycle.name}</div>
                      <p className="text-xs text-zinc-500 mt-1">{cycle.description || 'Sans description'}</p>
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-500">#{cycle.order || 0}</td>
                    <td className="px-6 py-4 text-sm text-zinc-500">{levelCount}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                          cycle.isActive ? 'bg-green-50 text-green-700' : 'bg-zinc-100 text-zinc-600'
                        }`}
                      >
                        {cycle.isActive ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/cycles/edit/${cycle.id}`}
                          className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => void handleDelete(cycle.id)}
                          className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : null}
      </div>
    </div>
  );
};

export default CycleList;
