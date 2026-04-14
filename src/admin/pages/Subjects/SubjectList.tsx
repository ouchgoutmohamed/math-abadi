import React from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { subjectService } from '../../../lib/firestore';
import { formatDate, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Subject } from '../../types';

const SubjectList = () => {
  const [subjects, setSubjects] = React.useState<Subject[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      setSubjects(await subjectService.getSubjects());
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les matières.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (subject: Subject) => {
    if (!window.confirm(`Supprimer la matière "${subject.name}" ?`)) {
      return;
    }

    try {
      await subjectService.deleteSubject(subject.id);
      setSubjects((current) => current.filter((item) => item.id !== subject.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  const filteredSubjects = subjects.filter((subject) =>
    [subject.name, subject.description].join(' ').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des matières"
        description="Créez les matières utilisées dans les examens et l’organisation pédagogique."
        actions={
          <Link
            to="/admin/subjects/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter une matière
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher une matière..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des matières..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredSubjects.length === 0 ? <AdminEmptyState message="Aucune matière trouvée." /> : null}

        {!isLoading && !error && filteredSubjects.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Matière</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredSubjects.map((subject) => (
                <tr key={subject.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{subject.name}</div>
                    <p className="text-xs text-zinc-500 mt-1">{subject.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{subject.order}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{formatDate(subject.updatedAt || subject.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/subjects/edit/${subject.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(subject)}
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

export default SubjectList;