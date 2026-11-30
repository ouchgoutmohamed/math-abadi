import React from 'react';
import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../lib/utils';
import { ThemeToggle } from '../../components/ThemeToggle';

interface TopbarProps {
  onToggleSidebar: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
  const { user, role } = useAuth();

  return (
    <header className="h-16 bg-surface border-b border-border sticky top-0 z-40 px-8 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-text-secondary hover:bg-surface-strong"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <div className="text-sm font-bold text-text-primary">Administration Abadi Maths</div>
          <div className="text-xs text-text-secondary">Espace sécurisé connecté à Firebase</div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <div className="flex items-center gap-3 pl-2 pr-1 py-1 rounded-xl">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-text-primary">{user?.displayName || user?.email || 'Administrateur'}</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary">{role || 'admin'}</div>
          </div>
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
            {getInitials(user?.displayName, user?.email)}
          </div>
        </div>
      </div>
    </header>
  );
};
