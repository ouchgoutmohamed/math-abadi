import React from 'react';
import { CheckCircle2, Edit2, Plus, Search, Trash2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { filiereService } from '../../../lib/firestore';
import { getLevelLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Filiere } from '../../types';

const FiliereList = () => {
  const [filieres, setFilieres] = React.useState<Filiere[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setFilieres(await filiereService.getFilieres());
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les filières.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette filière ?')) {
      return;
    }

    try {
      await filiereService.deleteFiliere(id);
      setFilieres((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression de la filière a échoué.');
    }
  };

  const toggleStatus = async (filiere: Filiere) => {
    try {
      await filiereService.saveFiliere(filiere.id, { ...filiere, isActive: !filiere.isActive });
      setFilieres((current) =>
        current.map((item) => (item.id === filiere.id ? { ...item, isActive: !item.isActive } : item))
      );
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La mise à jour du statut a échoué.');
    }
  };

  const filteredFilieres = filieres.filter((filiere) =>
    [filiere.name, filiere.description].join(' ').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des filières"
        description="Gérez les branches d'études associées aux niveaux du lycée."
        actions={
          <Link
            to="/admin/filieres/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter une filière
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher une filière..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des filières..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredFilieres.length === 0 ? (
          <AdminEmptyState message="Aucune filière trouvée." />
        ) : null}

        {!isLoading && !error && filteredFilieres.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Filière</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Niveaux</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredFilieres.map((filiere) => (
                <tr key={filiere.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{filiere.name}</div>
                    <p className="text-xs text-zinc-500 mt-1">{filiere.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">#{filiere.order || 0}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {filiere.levelIds.map((levelId) => (
                        <span key={levelId} className="text-[10px] font-bold px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded-md">
                          {getLevelLabel(levelId)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      type="button"
                      onClick={() => void toggleStatus(filiere)}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                        filiere.isActive ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'
                      }`}
                    >
                      {filiere.isActive ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Active
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" /> Inactive
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/filieres/edit/${filiere.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(filiere.id)}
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

export default FiliereList;
