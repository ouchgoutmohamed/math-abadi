import React from 'react';
import {
  Download,
  File,
  Grid,
  Image as ImageIcon,
  List,
  Search,
  Video,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../components/AdminStates';
import { mediaService } from '../../lib/firestore';
import { formatDate, formatFileSize } from '../lib/utils';
import type { MediaFile } from '../types';

const MediaIcon = ({ type }: { type: MediaFile['type'] }) => {
  if (type === 'image') {
    return <ImageIcon className="w-4 h-4 text-info" />;
  }

  if (type === 'video') {
    return <Video className="w-4 h-4 text-secondary" />;
  }

  return <File className="w-4 h-4 text-error" />;
};

const MediaLibrary = () => {
  const [files, setFiles] = React.useState<MediaFile[]>([]);
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const fetchFiles = React.useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      setFiles(await mediaService.getMediaFiles());
    } catch (err) {
      console.error(err);
      setError('Impossible de charger la médiathèque.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchFiles();
  }, [fetchFiles]);

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || file.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Médiathèque"
        description="Consultation uniquement: les uploads Storage sont désactivés."
      />

      <div className="bg-surface p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Rechercher un fichier..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-surface-strong p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-primary'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-surface text-text-primary shadow-sm' : 'text-text-tertiary hover:text-primary'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="px-4 py-2 bg-surface border border-border rounded-xl text-sm outline-none"
          >
            <option value="all">Tous les types</option>
            <option value="image">Images</option>
            <option value="pdf">PDF</option>
            <option value="video">Vidéos</option>
            <option value="other">Autres</option>
          </select>
        </div>
      </div>

      {error ? <AdminErrorState message={error} onRetry={() => void fetchFiles()} /> : null}

      {isLoading ? <AdminLoadingState message="Chargement des médias..." /> : null}

      {!isLoading && filteredFiles.length === 0 ? <AdminEmptyState message="Aucun média trouvé." /> : null}

      {!isLoading && filteredFiles.length > 0 && view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-6">
          {filteredFiles.map((file, index) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.03 }}
              className="group relative bg-surface rounded-2xl border border-border overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="aspect-square overflow-hidden bg-surface-strong relative">
                {file.type === 'image' ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <MediaIcon type={file.type} />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-surface rounded-lg text-text-primary hover:bg-surface-strong transition-all">
                    <Download className="w-4 h-4" />
                  </a>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10px] font-bold text-text-primary truncate mb-1" title={file.name}>
                  {file.name}
                </div>
                <div className="text-[9px] text-text-tertiary font-medium uppercase tracking-wider">
                  {formatFileSize(file.size)} • {formatDate(file.createdAt)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : null}

      {!isLoading && filteredFiles.length > 0 && view === 'list' ? (
        <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-muted border-b border-border-light">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Nom</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Taille</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary">Date</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-text-tertiary text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-surface-muted transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-surface-strong rounded-lg flex items-center justify-center">
                        <MediaIcon type={file.type} />
                      </div>
                      <span className="text-sm font-bold text-text-primary">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-text-secondary uppercase">{file.type}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatFileSize(file.size)}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{formatDate(file.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="p-2 text-text-tertiary hover:text-primary hover:bg-surface-strong rounded-lg transition-all">
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
};

export default MediaLibrary;
