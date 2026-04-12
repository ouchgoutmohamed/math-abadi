import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  FileEdit, 
  Layers, 
  Newspaper, 
  Users, 
  Settings, 
  Image as ImageIcon,
  LogOut,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';

const MENU_ITEMS = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/admin' },
  { label: 'Filières', icon: Layers, path: '/admin/filieres' },
  { label: 'Chapitres', icon: BookOpen, path: '/admin/chapters' },
  { label: 'Cours', icon: BookOpen, path: '/admin/courses' },
  { label: 'Exercices', icon: FileEdit, path: '/admin/exercises' },
  { label: 'Ressources', icon: Layers, path: '/admin/resources' },
  { label: 'Actualités', icon: Newspaper, path: '/admin/news' },
  { label: 'Utilisateurs', icon: Users, path: '/admin/users' },
  { label: 'Médiathèque', icon: ImageIcon, path: '/admin/media' },
  { label: 'Paramètres', icon: Settings, path: '/admin/settings' },
];

export const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-zinc-900 text-white flex flex-col z-50">
      <div className="p-6 flex items-center gap-3 border-b border-zinc-800">
        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
          <BookOpen className="text-zinc-900 w-5 h-5" />
        </div>
        <span className="font-bold text-lg tracking-tight">EduAdmin</span>
      </div>

      <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
        {MENU_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                isActive 
                  ? "bg-white text-zinc-900 font-bold" 
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("w-5 h-5", isActive ? "text-zinc-900" : "text-zinc-500 group-hover:text-white")} />
                <span className="text-sm">{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-4 h-4" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-zinc-800">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-zinc-400 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};
