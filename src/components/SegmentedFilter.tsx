import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

export interface SegmentOption {
  value: string;
  label: React.ReactNode;
  /** Nombre d'éléments, affiché en petit à côté du libellé. */
  count?: number;
  /** Pastille de couleur (filières). */
  dotClass?: string;
  disabled?: boolean;
  /** Texte d'aide au survol (option désactivée…). */
  hint?: string;
  /** Lien : le filtre change l'adresse de la page (partageable, bouton Retour). */
  to?: string;
}

interface SegmentedFilterProps {
  /** Nom du groupe pour les lecteurs d'écran : « Filière », « Cycle »… */
  label: string;
  options: SegmentOption[];
  value: string;
  onChange?: (value: string) => void;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Filtre « à onglets » dans le style de la bascule Élève / Professeur :
 * Collège | Lycée, filières, niveaux…
 */
export function SegmentedFilter({ label, options, value, onChange, size = 'md', className }: SegmentedFilterProps) {
  return (
    <div role="group" aria-label={label} className={cn('inline-flex flex-wrap gap-1 p-1 bg-surface-strong rounded-2xl', className)}>
      {options.map((option) => {
        const isActive = option.value === value;
        const content = (
          <>
            {option.dotClass ? (
              <span aria-hidden="true" className={cn('w-2 h-2 rounded-full shrink-0', isActive ? 'bg-white' : option.dotClass)} />
            ) : null}
            <span>{option.label}</span>
            {typeof option.count === 'number' ? (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] font-bold leading-5',
                  isActive ? 'bg-white/20 text-white' : 'bg-surface text-text-tertiary'
                )}
              >
                {option.count}
              </span>
            ) : null}
          </>
        );
        const classes = cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all whitespace-nowrap',
          size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
          isActive
            ? 'bg-primary text-white shadow-sm'
            : option.disabled
              ? 'text-text-faint cursor-not-allowed'
              : 'text-text-secondary hover:text-primary hover:bg-surface'
        );

        if (option.disabled) {
          return (
            <span key={option.value} aria-disabled="true" title={option.hint} className={classes}>
              {content}
            </span>
          );
        }

        if (option.to) {
          return (
            <Link
              key={option.value}
              to={option.to}
              aria-current={isActive ? 'true' : undefined}
              title={option.hint}
              className={classes}
              onClick={() => onChange?.(option.value)}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            title={option.hint}
            className={classes}
            onClick={() => onChange?.(option.value)}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
