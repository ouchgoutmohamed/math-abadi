import React from 'react';
import { Download, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { examService } from '../../../lib/firestore';
import { formatDate, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Exam } from '../../types';

const ExamList = () => {
  const [exams, setExams] = React.useState<Exam[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      setExams(await examService.getExams({ includeDrafts: true }));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les examens.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (exam: Exam) => {
    if (!window.confirm(`Supprimer l'examen "${exam.title}" ?`)) {
      return;
    }

    try {
      await examService.deleteExam(exam.id);
      setExams((current) => current.filter((item) => item.id !== exam.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  const filteredExams = exams.filter((exam) =>
    [exam.title, exam.description, exam.subject, String(exam.year)]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des examens"
        description="Centralisez les sujets d'examens et leurs corrections."
        actions={
          <Link
            to="/admin/exams/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter un examen
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher un examen..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des examens..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredExams.length === 0 ? (
          <AdminEmptyState message="Aucun examen trouvé." />
        ) : null}

        {!isLoading && !error && filteredExams.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Examen</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Année</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Session</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredExams.map((exam) => (
                <tr key={exam.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{exam.title}</div>
                    <p className="text-xs text-zinc-500 mt-1">{exam.subject}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{exam.year}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{exam.session}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(exam.status)}`}>
                      {getStatusLabel(exam.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{formatDate(exam.updatedAt || exam.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {exam.fileUrl ? (
                        <a
                          href={exam.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/exams/edit/${exam.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(exam)}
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

export default ExamList;
