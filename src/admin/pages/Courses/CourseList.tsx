import React from 'react';
import { Download, Edit2, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { courseService, curriculumService } from '../../../lib/firestore';
import { getLevelLabel, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Chapter, Course } from '../../types';

const CourseList = () => {
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [courseData, chapterData] = await Promise.all([
        courseService.getCourses({ includeDrafts: true }),
        curriculumService.getChapters({ includeInactive: true }),
      ]);
      setCourses(courseData);
      setChapters(chapterData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les cours.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce cours ?')) {
      return;
    }

    try {
      await courseService.deleteCourse(id);
      setCourses((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du cours a échoué.');
    }
  };

  const chapterMap = new Map(chapters.map((chapter) => [chapter.id, chapter.title]));
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = [course.title, course.description, chapterMap.get(course.chapterId)]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des cours"
        description="Gérez les contenus pédagogiques publiés sur la plateforme."
        actions={
          <Link
            to="/admin/courses/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter un cours
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Rechercher par titre..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="all">Tous les statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
        </select>
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des cours..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredCourses.length === 0 ? (
          <AdminEmptyState message="Aucun cours trouvé." />
        ) : null}

        {!isLoading && !error && filteredCourses.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Cours</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Chapitre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Niveau</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{course.title}</div>
                    <p className="text-xs text-text-secondary mt-1">{course.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{chapterMap.get(course.chapterId) || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{getLevelLabel(course.levelId)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(course.status)}`}>
                      {getStatusLabel(course.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/curriculum/${course.cycleId}/${course.levelId}/${course.chapterId}/${course.id}`}
                        className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      {course.pdfUrl ? (
                        <a
                          href={course.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/courses/edit/${course.id}`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(course.id)}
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

export default CourseList;
