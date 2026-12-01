import React from 'react';
import { Download, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import {
  AcademicSelects,
  EMPTY_ACADEMIC_SELECTION,
  FilterResult,
  filterSelectClass,
  matchesAdminSelection,
  usePersistentFilter,
  withCourseFallback,
} from '../../components/AdminFilters';
import { courseService, exerciseService } from '../../../lib/firestore';
import { formatDate, getLevelLabel, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Course, Exercise } from '../../types';

const INITIAL_FILTERS = { ...EMPTY_ACADEMIC_SELECTION, searchQuery: '', statusFilter: 'all' };

const ExerciseList = () => {
  const [exercises, setExercises] = React.useState<Exercise[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [filters, setFilters] = usePersistentFilter('exercises', INITIAL_FILTERS);
  const { searchQuery, statusFilter } = filters;
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [exerciseData, courseData] = await Promise.all([
        exerciseService.getExercises({ includeDrafts: true }),
        courseService.getCourses({ includeDrafts: true }),
      ]);
      setExercises(exerciseData);
      setCourses(courseData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les devoirs.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (exercise: Exercise) => {
    if (!window.confirm(`Supprimer "${exercise.title}" ?`)) {
      return;
    }

    try {
      await exerciseService.deleteExercise(exercise.id);
      setExercises((current) => current.filter((item) => item.id !== exercise.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  const coursesById = new Map(courses.map((course) => [course.id, course]));
  const academicOf = (exercise: Exercise) => withCourseFallback(exercise, coursesById);

  const filteredExercises = exercises.filter((exercise) => {
    const matchesSearch = [exercise.title, exercise.description, exercise.level, coursesById.get(exercise.courseId || '')?.title]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || exercise.status === statusFilter;
    return matchesSearch && matchesStatus && matchesAdminSelection(academicOf(exercise), filters);
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des devoirs"
        description="Publiez les devoirs et leurs corrigés."
        actions={
          <Link
            to="/admin/exercises/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter un devoir
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row md:flex-wrap md:items-center gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Rechercher un devoir..."
            value={searchQuery}
            onChange={(event) => setFilters({ ...filters, searchQuery: event.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <select
          aria-label="Statut"
          value={statusFilter}
          onChange={(event) => setFilters({ ...filters, statusFilter: event.target.value })}
          className={filterSelectClass}
        >
          <option value="all">Tous les statuts</option>
          <option value="published">Publiés</option>
          <option value="draft">Brouillons</option>
        </select>

        <AcademicSelects
          items={exercises.map(academicOf)}
          selection={filters}
          onChange={(selection) => setFilters({ ...filters, ...selection })}
        />

        <FilterResult
          shown={filteredExercises.length}
          total={exercises.length}
          isFiltered={isFiltered}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des devoirs..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredExercises.length === 0 ? (
          <AdminEmptyState message="Aucun devoir trouvé." />
        ) : null}

        {!isLoading && !error && filteredExercises.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Devoir</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Niveau</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Difficulté</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredExercises.map((exercise) => (
                <tr key={exercise.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{exercise.title}</div>
                    <p className="text-xs text-text-secondary mt-1">{exercise.count || 0} exercice(s)</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{academicOf(exercise).levelId ? getLevelLabel(academicOf(exercise).levelId) : exercise.level || 'N/A'}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{exercise.difficulty}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(exercise.status)}`}>
                      {getStatusLabel(exercise.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDate(exercise.updatedAt || exercise.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {exercise.fileUrl ? (
                        <a
                          href={exercise.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/exercises/edit/${exercise.id}`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(exercise)}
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

export default ExerciseList;
