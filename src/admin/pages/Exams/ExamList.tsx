import React from 'react';
import { Download, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { examService } from '../../../lib/firestore';
import { formatDate, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import { EXAM_CATEGORIES, isExamInCategory } from '../../../lib/examCategories';
import { EXAM_SESSION_OPTIONS, type Exam, type ExamCategory } from '../../types';

const ExamList = ({ category = 'national' }: { category?: ExamCategory }) => {
  const config = EXAM_CATEGORIES[category];
  const [exams, setExams] = React.useState<Exam[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await examService.getExams({ includeDrafts: true });
      setExams(data.filter((exam) => isExamInCategory(exam, category)));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les examens.');
    } finally {
      setIsLoading(false);
    }
  }, [category]);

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
    [exam.title, exam.description, exam.organizer, String(exam.year)]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title={config.adminTitle}
        description={config.adminDescription}
        actions={
          <Link
            to={`${config.adminPath}/new`}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> {config.addLabel}
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder={config.searchPlaceholder}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des examens..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredExams.length === 0 ? (
          <AdminEmptyState message={`Aucun ${config.itemLabel} trouvé.`} />
        ) : null}

        {!isLoading && !error && filteredExams.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Examen</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Année</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">{category === 'national' ? 'Session' : config.organizerLabel}</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredExams.map((exam) => (
                <tr key={exam.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{exam.title}</div>
                    {exam.organizer ? <p className="text-xs text-text-secondary mt-1">{exam.organizer}</p> : null}
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{exam.year}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">
                    {category === 'national'
                      ? EXAM_SESSION_OPTIONS.find((option) => option.value === exam.session)?.label || exam.session
                      : exam.organizer || '—'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(exam.status)}`}>
                      {getStatusLabel(exam.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDate(exam.updatedAt || exam.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {exam.fileUrl ? (
                        <a
                          href={exam.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`${config.adminPath}/edit/${exam.id}`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(exam)}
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

export default ExamList;
