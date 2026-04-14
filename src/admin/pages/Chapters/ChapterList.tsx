import React from 'react';
import { Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminPageHeader } from '../../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../../components/AdminStates';
import { curriculumService, levelService } from '../../../lib/firestore';
import { getLevelLabel, parseFirebaseErrorMessage } from '../../lib/utils';
import type { Chapter, Level } from '../../types';

const ChapterList = () => {
  const [chapters, setChapters] = React.useState<Chapter[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchData = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const [chapterData, levelData] = await Promise.all([curriculumService.getChapters(), levelService.getLevels()]);
      setChapters(chapterData);
      setLevels(levelData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les chapitres.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce chapitre ?')) {
      return;
    }

    try {
      await curriculumService.deleteChapter(id);
      setChapters((current) => current.filter((item) => item.id !== id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du chapitre a échoué.');
    }
  };

  const filteredChapters = chapters.filter((chapter) =>
    [chapter.title, chapter.description].join(' ').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Gestion des chapitres"
        description="Organisez les cours dans les chapitres du programme."
        actions={
          <Link
            to="/admin/chapters/new"
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" /> Ajouter un chapitre
          </Link>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher un chapitre..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        {isLoading ? <AdminLoadingState message="Chargement des chapitres..." /> : null}
        {!isLoading && error ? <AdminErrorState message={error} onRetry={() => void fetchData()} /> : null}
        {!isLoading && !error && filteredChapters.length === 0 ? (
          <AdminEmptyState message="Aucun chapitre trouvé." />
        ) : null}

        {!isLoading && !error && filteredChapters.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Chapitre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Niveau</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Ordre</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredChapters.map((chapter) => (
                <tr key={chapter.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="font-bold text-zinc-900">{chapter.title}</div>
                    <p className="text-xs text-zinc-500 mt-1">{chapter.description || 'Sans description'}</p>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{getLevelLabel(chapter.levelId)}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">#{chapter.order || 0}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/chapters/edit/${chapter.id}`}
                        className="p-2 text-zinc-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleDelete(chapter.id)}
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

export default ChapterList;
