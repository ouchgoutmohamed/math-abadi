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
import { courseService, olympiadService, resourceService } from '../../../lib/firestore';
import { formatDate, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import { DOCUMENT_AUDIENCE_OPTIONS, DOCUMENT_CATEGORY_OPTIONS, getPrimaryResourceLink, hasResourceLink, type Course, type Resource } from '../../types';

const INITIAL_FILTERS = { ...EMPTY_ACADEMIC_SELECTION, searchQuery: '', statusFilter: 'all' };

const ResourceList = () => {
  const [resources, setResources] = React.useState<Resource[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [themeTitles, setThemeTitles] = React.useState<Map<string, string>>(new Map());
  const [filters, setFilters] = usePersistentFilter('resources', INITIAL_FILTERS);
  const { searchQuery, statusFilter } = filters;
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(INITIAL_FILTERS);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [resourceData, courseData, themeData] = await Promise.all([
        resourceService.getResources({ includeDrafts: true }),
        courseService.getCourses({ includeDrafts: true }),
        olympiadService.getThemes({ includeDrafts: true }),
      ]);
      setResources(resourceData);
      setCourses(courseData);
      // Les documents d'olympiades sont rattachés à un thème : son titre prend la place du cours.
      setThemeTitles(new Map(themeData.map((theme) => [theme.id, `Olympiades · ${theme.title}`])));
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les ressources.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (resource: Resource) => {
    if (!window.confirm(`Supprimer la ressource "${resource.title}" ?`)) {
      return;
    }

    try {
      await resourceService.deleteResource(resource.id);
      setResources((current) => current.filter((item) => item.id !== resource.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression a échoué.');
    }
  };

  const courseMap = new Map([...courses.map((course) => [course.id, course.title] as const), ...themeTitles]);
  const coursesById = new Map(courses.map((course) => [course.id, course]));
  const academicOf = (resource: Resource) => withCourseFallback(resource, coursesById);

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = [resource.title, resource.description, resource.type, courseMap.get(resource.courseId || '')]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || resource.status === statusFilter;
    return matchesSearch && matchesStatus && matchesAdminSelection(academicOf(resource), filters);
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des ressources"
        description="Administrez les PDF, images, liens et supports complémentaires."
        actions={
          <Link
            to="/admin/resources/new"
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover"
          >
            <Plus className="w-4 h-4" /> Ajouter une ressource
          </Link>
        }
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row md:flex-wrap md:items-center gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Rechercher une ressource..."
            value={searchQuery}
            onChange={(event) => setFilters({ ...filters, searchQuery: event.target.value })}
            className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          value={statusFilter}
          aria-label="Statut"
          onChange={(event) => setFilters({ ...filters, statusFilter: event.target.value })}
          className={filterSelectClass}
        >
          <option value="all">Tous les statuts</option>
          <option value="published">Publiées</option>
          <option value="draft">Brouillons</option>
        </select>

        <AcademicSelects
          items={resources.map(academicOf)}
          selection={filters}
          onChange={(selection) => setFilters({ ...filters, ...selection })}
        />

        <FilterResult
          shown={filteredResources.length}
          total={resources.length}
          isFiltered={isFiltered}
          onReset={() => setFilters(INITIAL_FILTERS)}
        />
      </div>

      <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des ressources..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredResources.length === 0 ? (
          <AdminEmptyState message="Aucune ressource trouvée." />
        ) : null}

        {!isLoading && !error && filteredResources.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Ressource</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Cours</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredResources.map((resource) => (
                <tr key={resource.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-text-primary">{resource.title}</div>
                    <p className="text-xs text-text-secondary mt-1">{resource.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{resource.category ? (
                    <>
                      <div className="font-bold text-text-primary">{DOCUMENT_CATEGORY_OPTIONS.find((option) => option.value === resource.category)?.label}</div>
                      <div className="text-xs">{DOCUMENT_AUDIENCE_OPTIONS.find((option) => option.value === resource.audience)?.label}</div>
                    </>
                  ) : (
                    <span className={resource.type === 'quiz' ? 'font-bold text-secondary' : 'uppercase'}>
                      {resource.type === 'quiz' ? 'Jeu QCM' : resource.type}
                    </span>
                  )}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{courseMap.get(resource.courseId || '') || 'Global'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(resource.status)}`}>
                      {getStatusLabel(resource.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDate(resource.updatedAt || resource.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {hasResourceLink(resource) ? (
                        <a
                          href={getPrimaryResourceLink(resource)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/resources/edit/${resource.id}`}
                        className="p-2 text-text-tertiary hover:text-info hover:bg-info-soft rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(resource)}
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

export default ResourceList;
