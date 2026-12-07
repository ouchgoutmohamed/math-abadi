import React from 'react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../../lib/utils';

export const INPUT_CLASS =
  'w-full px-4 py-3 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-60';
export const TEXTAREA_CLASS = `${INPUT_CLASS} leading-relaxed font-mono text-xs`;

export function Field({
  label,
  htmlFor,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={htmlFor} className="text-sm font-bold text-text-primary block">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-text-tertiary">{hint}</p> : null}
    </div>
  );
}

export function FormHeader({ title, description, isSaving }: { title: string; description: string; isSaving: boolean }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Retour"
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-surface-strong rounded-xl transition-all text-text-secondary hover:text-primary"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-text-primary">{title}</h1>
          <p className="text-text-secondary mt-1">{description}</p>
        </div>
      </div>
      <button
        type="submit"
        disabled={isSaving}
        className="px-6 py-2 bg-primary text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-primary-hover disabled:opacity-50 shrink-0"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Enregistrer
      </button>
    </div>
  );
}

/** « a, b ; c » → ['a', 'b', 'c'] */
export function splitList(value: string) {
  return value
    .split(/[,;\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const STATUS_LABELS = { draft: 'Brouillon', published: 'Publié' } as const;

export function StatusPill({ status }: { status: 'draft' | 'published' }) {
  return (
    <span
      className={cn(
        'inline-flex px-2.5 py-1 rounded-full text-xs font-bold',
        status === 'published' ? 'bg-success-soft text-success' : 'bg-surface-strong text-text-secondary'
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
