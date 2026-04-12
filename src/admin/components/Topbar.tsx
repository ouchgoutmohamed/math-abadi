import React from 'react';
import { Search, Bell, User, ChevronDown } from 'lucide-react';

export const Topbar = () => {
  return (
    <header className="h-16 bg-white border-b border-zinc-200 sticky top-0 z-40 px-8 flex items-center justify-between">
      <div className="flex items-center gap-4 flex-grow max-w-xl">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input 
            type="text" 
            placeholder="Recherche globale (cours, exercices...)" 
            className="w-full pl-10 pr-4 py-2 bg-zinc-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-zinc-900 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-zinc-500 hover:bg-zinc-100 rounded-lg transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-px bg-zinc-200"></div>

        <button className="flex items-center gap-3 pl-2 pr-1 py-1 hover:bg-zinc-50 rounded-xl transition-all group">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-zinc-900">Yvan Monka</div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Administrateur</div>
          </div>
          <div className="w-10 h-10 bg-zinc-900 rounded-full flex items-center justify-center text-white font-bold text-sm">
            YM
          </div>
          <ChevronDown className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 transition-all" />
        </button>
      </div>
    </header>
  );
};
