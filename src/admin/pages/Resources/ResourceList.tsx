import React from 'react';
import { Download, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { courseService, resourceService } from '../../../lib/firestore';
import { formatDate, getStatusClasses, getStatusLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Course, Resource } from '../../types';

const ResourceList = () => {
  const [resources, setResources] = React.useState<Resource[]>([]);
  const [courses, setCourses] = React.useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [resourceData, courseData] = await Promise.all([
        resourceService.getResources({ includeDrafts: true }),
        courseService.getCourses({ includeDrafts: true }),
      ]);
      setResources(resourceData);
      setCourses(courseData);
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

  const filteredResources = resources.filter((resource) => {
    const matchesSearch = [resource.title, resource.description, resource.type]
      .join(' ')
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || resource.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const courseMap = new Map(courses.map((course) => [course.id, course.title]));

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des ressources"
        description="Administrez les PDF, images, liens et supports complémentaires."
        actions={
          <Link
            to="/admin/resources/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter une ressource
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher une ressource..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="px-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
        >
          <option value="all">Tous les statuts</option>
          <option value="published">Publiées</option>
          <option value="draft">Brouillons</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des ressources..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredResources.length === 0 ? (
          <AdminEmptyState message="Aucune ressource trouvée." />
        ) : null}

        {!isLoading && !error && filteredResources.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ressource</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Cours</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Statut</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Maj</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredResources.map((resource) => (
                <tr key={resource.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{resource.title}</div>
                    <p className="text-xs text-zinc-500 mt-1">{resource.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500 uppercase">{resource.type}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{courseMap.get(resource.courseId || '') || 'Global'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(resource.status)}`}>
                      {getStatusLabel(resource.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{formatDate(resource.updatedAt || resource.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {resource.fileUrl || resource.externalUrl ? (
                        <a
                          href={resource.fileUrl || resource.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : null}
                      <Link
                        to={`/admin/resources/edit/${resource.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(resource)}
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

export default ResourceList;
