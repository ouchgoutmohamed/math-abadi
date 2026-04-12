import React from 'react';
import { 
  Search, 
  Upload, 
  Grid, 
  List, 
  File, 
  Image as ImageIcon, 
  Video, 
  MoreVertical,
  Trash2,
  Download,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

const MOCK_MEDIA = [
  { id: 1, name: 'cours-suites-limites.pdf', type: 'pdf', size: '2.4 MB', date: '12/04/2024', thumb: 'https://picsum.photos/seed/pdf/200/200' },
  { id: 2, name: 'hero-background.jpg', type: 'image', size: '1.1 MB', date: '11/04/2024', thumb: 'https://picsum.photos/seed/bg/200/200' },
  { id: 3, name: 'logo-eduvantage.png', type: 'image', size: '45 KB', date: '10/04/2024', thumb: 'https://picsum.photos/seed/logo/200/200' },
  { id: 4, name: 'intro-geometrie.mp4', type: 'video', size: '45.8 MB', date: '09/04/2024', thumb: 'https://picsum.photos/seed/video/200/200' },
  { id: 5, name: 'exercices-bac-2024.pdf', type: 'pdf', size: '850 KB', date: '08/04/2024', thumb: 'https://picsum.photos/seed/exo/200/200' },
  { id: 6, name: 'avatar-yvan.jpg', type: 'image', size: '120 KB', date: '07/04/2024', thumb: 'https://picsum.photos/seed/avatar/200/200' },
];

const MediaLibrary = () => {
  const [view, setView] = React.useState('grid');

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Médiathèque</h1>
          <p className="text-zinc-500 mt-1">Gérez vos images, documents et vidéos en un seul endroit.</p>
        </div>
        <button className="px-6 py-2 bg-zinc-900 text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-zinc-800 transition-all shadow-lg shadow-zinc-900/10">
          <Upload className="w-4 h-4" /> Téléverser des fichiers
        </button>
      </div>

      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Rechercher un fichier..." 
            className="w-full pl-10 pr-4 py-2 bg-zinc-50 border border-zinc-100 rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all outline-none"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-zinc-100 p-1 rounded-xl">
            <button 
              onClick={() => setView('grid')}
              className={cn("p-2 rounded-lg transition-all", view === 'grid' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600")}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setView('list')}
              className={cn("p-2 rounded-lg transition-all", view === 'list' ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-400 hover:text-zinc-600")}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
          <select className="px-4 py-2 bg-white border border-zinc-200 rounded-xl text-sm font-medium hover:bg-zinc-50 transition-all outline-none">
            <option>Tous les types</option>
            <option>Images</option>
            <option>Documents (PDF)</option>
            <option>Vidéos</option>
          </select>
        </div>
      </div>

      {/* Grid View */}
      {view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
          {MOCK_MEDIA.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="group relative bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-lg transition-all"
            >
              <div className="aspect-square overflow-hidden bg-zinc-100 relative">
                <img 
                  src={file.thumb} 
                  alt={file.name} 
                  className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                  <button className="p-2 bg-white rounded-lg text-zinc-900 hover:bg-zinc-100 transition-all">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-red-500 rounded-lg text-white hover:bg-red-600 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="absolute top-2 left-2">
                  <div className="p-1.5 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm">
                    {file.type === 'pdf' && <File className="w-3 h-3 text-red-500" />}
                    {file.type === 'image' && <ImageIcon className="w-3 h-3 text-blue-500" />}
                    {file.type === 'video' && <Video className="w-3 h-3 text-purple-500" />}
                  </div>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[10px] font-bold text-zinc-900 truncate mb-1" title={file.name}>{file.name}</div>
                <div className="text-[9px] text-zinc-400 font-medium uppercase tracking-wider">{file.size} • {file.date}</div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-100">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Nom du fichier</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Type</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Taille</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400">Date</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {MOCK_MEDIA.map((file) => (
                <tr key={file.id} className="hover:bg-zinc-50 transition-all">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-zinc-100 rounded-lg flex items-center justify-center">
                        {file.type === 'pdf' && <File className="w-4 h-4 text-red-500" />}
                        {file.type === 'image' && <ImageIcon className="w-4 h-4 text-blue-500" />}
                        {file.type === 'video' && <Video className="w-4 h-4 text-purple-500" />}
                      </div>
                      <span className="text-sm font-bold text-zinc-900">{file.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">{file.type}</span>
                  </td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{file.size}</td>
                  <td className="px-6 py-4 text-sm text-zinc-500">{file.date}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg transition-all">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

import { cn } from '@/src/lib/utils';
export default MediaLibrary;
