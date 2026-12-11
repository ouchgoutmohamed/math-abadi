import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import {
  OLYMPIAD_ANNALES_PATH,
  OLYMPIAD_LEVELS,
  OLYMPIAD_MOCK_TESTS_PATH,
  OLYMPIADS_PATH,
  olympiadLevelPath,
} from '../data/olympiadConfig';
import { MOROCCO_REGIONS } from '../data/examRegions';
import { cn } from '../lib/utils';

const ENTRY =
  'group flex items-center justify-between gap-3 rounded-2xl border border-border-light bg-surface p-3 hover:border-primary/40 hover:shadow-sm transition-all';

/** Menu « Olympiades » de l'en-tête : les niveaux (Gamma, Bêta, Alpha…) et les pages utiles. */
export function OlympiadsMenu({ onNavigate }: { onNavigate?: () => void }) {
  const levels = [...OLYMPIAD_LEVELS].sort((left, right) => left.order - right.order);
  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Niveaux</div>
      <ul className="grid gap-2">
        {levels.map((level) => (
          <li key={level.id}>
            <Link to={olympiadLevelPath(level.id)} onClick={onNavigate} className={ENTRY}>
              <span className="flex items-center gap-3 min-w-0">
                <span aria-hidden="true" className={cn('w-2.5 h-2.5 rounded-full shrink-0', level.color.bar)} />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-text-primary group-hover:text-primary">{level.name}</span>
                  <span className="block text-xs text-text-tertiary truncate">
                    {level.tagline} · {level.classes}
                  </span>
                </span>
              </span>
              <ChevronRight className="w-4 h-4 shrink-0 text-text-faint group-hover:text-primary transition-colors" />
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        {[
          { to: OLYMPIAD_ANNALES_PATH, label: 'Annales' },
          { to: OLYMPIAD_MOCK_TESTS_PATH, label: 'Tests blancs' },
          { to: `${OLYMPIADS_PATH}/calendrier`, label: 'Calendrier' },
          { to: `${OLYMPIADS_PATH}/glossaire`, label: 'Glossaire' },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            className="rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-bold text-text-secondary hover:border-primary hover:text-primary transition-colors"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/** Menu « Examens » de l'en-tête : examens nationaux, et examens régionaux par région du Maroc. */
export function ExamsMenu({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="space-y-4">
      <Link to="/exams?type=national" onClick={onNavigate} className={ENTRY}>
        <span>
          <span className="block text-sm font-bold text-text-primary group-hover:text-primary">Examens nationaux</span>
          <span className="block text-xs text-text-tertiary">2ème année bac, toutes filières</span>
        </span>
        <ChevronRight className="w-4 h-4 shrink-0 text-text-faint group-hover:text-primary transition-colors" />
      </Link>
      <div className="space-y-2">
        <Link
          to="/exams?type=regional"
          onClick={onNavigate}
          className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-text-tertiary hover:text-primary"
        >
          Examens régionaux <ChevronRight className="w-3.5 h-3.5" />
        </Link>
        <ul className="grid grid-cols-2 gap-1">
          {MOROCCO_REGIONS.map((region) => (
            <li key={region.id}>
              <Link
                to={`/exams?type=regional&region=${region.id}`}
                onClick={onNavigate}
                className="block rounded-xl px-2 py-1.5 text-sm font-semibold text-text-secondary hover:bg-surface-muted hover:text-primary transition-colors"
              >
                {region.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
