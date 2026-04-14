import React from 'react';
import {
  Download,
  File,
  Grid,
  Image as ImageIcon,
  List,
  Search,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import { motion } from 'motion/react';
import { AdminPageHeader } from '../components/AdminPageHeader';
import { AdminEmptyState, AdminErrorState, AdminLoadingState } from '../components/AdminStates';
import { mediaService, storageService } from '../../lib/firestore';
import { formatDate, formatFileSize, parseFirebaseErrorMessage } from '../lib/utils';
import type { MediaFile } from '../types';

const MediaIcon = ({ type }: { type: MediaFile['type'] }) => {
  if (type === 'image') {
    return <ImageIcon className="w-4 h-4 text-blue-500" />;
  }

  if (type === 'video') {
    return <Video className="w-4 h-4 text-purple-500" />;
  }

  return <File className="w-4 h-4 text-red-500" />;
};

const MediaLibrary = () => {
  const [files, setFiles] = React.useState<MediaFile[]>([]);
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isUploading, setIsUploading] = React.useState(false);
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

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length === 0) {
      return;
    }

    setIsUploading(true);
    setError('');

    try {
      const uploads = await Promise.all(selectedFiles.map((file) => storageService.uploadMediaFile(file, 'media')));
      await Promise.all(
        uploads.map((upload) =>
          mediaService.saveMediaFile(null, {
            name: upload.name,
            url: upload.url,
            storagePath: upload.storagePath,
            size: upload.size,
            contentType: upload.contentType,
            type: upload.type,
          })
        )
      );
      await fetchFiles();
    } catch (err) {
      console.error(err);
      setError('Le téléversement a échoué.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (file: MediaFile) => {
    if (!window.confirm(`Supprimer "${file.name}" ?`)) {
      return;
    }

    try {
      await storageService.deleteFile(file.storagePath);
      await mediaService.deleteMediaFile(file.id);
      setFiles((current) => current.filter((item) => item.id !== file.id));
    } catch (err) {
      console.error(err);
      window.alert(parseFirebaseErrorMessage(err) || 'La suppression du média a échoué.');
    }
  };

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = typeFilter === 'all' || file.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Médiathèque"
        description="Gérez vos images, documents et vidéos en un seul endroit."
        actions={
          <label className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 cursor-pointer">
            {isUploading ? <Upload className="w-4 h-4 animate-pulse" /> : <Upload className="w-4 h-4" />}
            Téléverser des fichiers
            <input type="file" multiple accept=".pdf,image/*,video/*" onChange={handleUpload} className="hidden" />
          </label>
        }
      />

      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Rechercher un fichier..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-zinc-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`p-2 rounded-lg transition-all ${view === 'grid' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setView('list')}
              className={`p-2 rounded-lg transition-all ${view === 'list' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm outline-none"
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
              className="group relative bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="aspect-square overflow-hidden bg-zinc-100 relative">
                {file.type === 'image' ? (
                  <img src={file.url} alt={file.name} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <MediaIcon type={file.type} />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                  <a href={file.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-white rounded-lg text-zinc-900 hover:bg-zinc-100 transition-all">
                    <Download className="w-4 h-4" />
                  </a>
                  <button type="button" onClick={() => void handleDelete(file)} className="p-2 bg-red-500 rounded-lg text-white hover:bg-red-600 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10px] font-bold text-zinc-900 truncate mb-1" title={file.name}>
                  {file.name}
                </div>
                <div className="text-[9px] text-zinc-400 font-medium uppercase tracking-wider">
                  {formatFileSize(file.size)} • {formatDate(file.createdAt)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : null}

      {!isLoading && filteredFiles.length > 0 && view === 'list' ? (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Nom</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Taille</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Date</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center">
                        <MediaIcon type={file.type} />
                      </div>
                      <span className="text-sm font-bold text-zinc-900">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500 uppercase">{file.type}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{formatFileSize(file.size)}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{formatDate(file.createdAt)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a href={file.url} target="_blank" rel="noopener noreferrer" className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all">
                        <Download className="w-4 h-4" />
                      </a>
                      <button type="button" onClick={() => void handleDelete(file)} className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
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
