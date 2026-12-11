import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  BarChart3,
  BookCopy,
  Landmark,
  Timer,
  CalendarDays,
  Trophy,
  Archive,
  ListChecks,
  LayoutDashboard,
  BookOpen, 
  FileEdit, 
  Layers, 
  Settings, 
  Image as ImageIcon,
  Users,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useAuth } from '../context/AuthContext';
import { BRAND_NAME } from '../../lib/brand';
import { BrandMark } from '../../components/BrandLogo';

const MENU_ITEMS = [
  { label: 'Tableau de bord', icon: LayoutDashboard, path: '/admin' },
  { label: 'Statistiques', icon: BarChart3, path: '/admin/statistics' },
  { label: 'Cours', icon: BookOpen, path: '/admin/courses' },
  { label: 'Devoirs', icon: FileEdit, path: '/admin/exercises' },
  { label: 'Olympiades', icon: Trophy, path: '/admin/olympiades-themes' },
  { label: 'Exercices olympiques', icon: ListChecks, path: '/admin/olympiades-exercices' },
  { label: 'Tests blancs', icon: Timer, path: '/admin/olympiades-tests-blancs' },
  { label: 'Calendrier', icon: CalendarDays, path: '/admin/olympiades-calendrier' },
  { label: 'Annales olympiades', icon: Archive, path: '/admin/olympiades' },
  { label: 'Ressources', icon: Layers, path: '/admin/resources' },
  { label: 'Examens nationaux', icon: BookCopy, path: '/admin/exams' },
  { label: 'Préparation au concours', icon: Landmark, path: '/admin/concours' },
  { label: 'Médiathèque', icon: ImageIcon, path: '/admin/media' },
  { label: 'Utilisateurs', icon: Users, path: '/admin/users' },
  { label: 'Paramètres', icon: Settings, path: '/admin/settings' },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/admin/login');
  };

  return (
    <>
      {isOpen && <button type="button" className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />}
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen w-64 bg-primary text-white flex flex-col z-50 transition-transform',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
      <div className="p-6 flex items-center gap-3 border-b border-primary-hover">
        <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center p-1 shrink-0">
          <BrandMark className="h-full w-auto" />
        </div>
        <div className="flex flex-col leading-none">
          <span className="font-brand font-extrabold text-lg tracking-tight">{BRAND_NAME}</span>
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary-soft mt-1">Administration</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto lg:hidden p-1 text-primary-soft hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
        {MENU_ITEMS.map((item) => {
          const isActive =
            item.path === '/admin'
              ? location.pathname === '/admin'
              : location.pathname === item.path || location.pathname.startsWith(`${item.path}/`);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={cn(
                "flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                isActive
                  ? "bg-surface text-text-primary font-bold"
                  : "text-primary-soft hover:bg-primary-active hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("w-5 h-5", isActive ? "text-text-primary" : "text-primary-soft group-hover:text-white")} />
                <span className="text-sm">{item.label}</span>
              </div>
              {isActive && <ChevronRight className="w-4 h-4" />}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-primary-hover">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-primary-soft hover:text-error hover:bg-error/10 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Déconnexion</span>
        </button>
      </div>
      </aside>
    </>
  );
};
