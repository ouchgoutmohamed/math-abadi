import React from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { cycleService, levelService } from '../../../lib/firestore';
import { getCycleLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Cycle, Level } from '../../types';

const LevelList = () => {
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterCycle, setFilterCycle] = React.useState('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [levelsData, cyclesData] = await Promise.all([levelService.getLevels(), cycleService.getCycles()]);
      setLevels(levelsData);
      setCycles(cyclesData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les niveaux.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer ce niveau ?')) {
      return;
    }

    try {
      await levelService.deleteLevel(id);
      setLevels((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du niveau a échoué.');
    }
  };

  const filteredLevels = levels.filter((level) => {
    const matchesSearch = [level.name, level.description].join(' ').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCycle = filterCycle === 'all' || level.cycleId === filterCycle;
    return matchesSearch && matchesCycle;
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des niveaux"
        description="Créez les classes/niveaux qui structurent les chapitres et les cours."
        actions={
          <Link
            to="/admin/levels/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter un niveau
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher un niveau..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <select
          value={filterCycle}
          onChange={(event) => setFilterCycle(event.target.value)}
          className="px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
        >
          <option value="all">Tous les cycles</option>
          {cycles.map((cycle) => (
            <option key={cycle.id} value={cycle.id}>
              {cycle.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des niveaux..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredLevels.length === 0 ? (
          <AdminEmptyState message="Aucun niveau trouvé." />
        ) : null}

        {!isLoading && !error && filteredLevels.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Niveau</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Cycle</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredLevels.map((level) => (
                <tr key={level.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{level.name}</div>
                    <p className="text-xs text-zinc-500 mt-1">{level.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{getCycleLabel(level.cycleId)}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">#{level.order || 0}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                        level.isActive ? 'bg-green-50 text-green-700' : 'bg-zinc-100 text-zinc-600'
                      }`}
                    >
                      {level.isActive ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/levels/edit/${level.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(level.id)}
                        className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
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

export default LevelList;
