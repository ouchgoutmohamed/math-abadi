import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { Skeleton } from '../../components/Skeleton';
import { OLYMPIADS_PATH } from '../../data/olympiadConfig';

export function OlympiadLoading({ label = 'Chargement' }: { label?: string }) {
  return (
    <div className="container mx-auto px-4 py-12 space-y-8" aria-busy="true" aria-label={label}>
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-72 rounded-[40px]" />
    </div>
  );
}

export function OlympiadNotFound({ message = 'Cette page est introuvable.', backTo = OLYMPIADS_PATH, backLabel = 'Retour aux olympiades' }) {
  return (
    <div className="container mx-auto px-4 py-20 text-center space-y-4">
      <div className="w-20 h-20 bg-surface-strong rounded-full flex items-center justify-center mx-auto">
        <Search className="w-8 h-8 text-text-faint" />
      </div>
      <p className="text-text-secondary font-medium">{message}</p>
      <Link to={backTo} className="font-bold text-primary underline">
        {backLabel}
      </Link>
    </div>
  );
}

export function BackLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 text-sm font-bold text-text-tertiary hover:text-primary transition-colors group">
      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      {children}
    </Link>
  );
}
