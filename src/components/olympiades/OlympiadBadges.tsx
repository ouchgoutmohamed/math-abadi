import React from 'react';
import {
  Archive,
  BookOpen,
  ClipboardList,
  Dumbbell,
  Hash,
  Mountain,
  PencilLine,
  SearchCheck,
  Shapes,
  Sigma,
  Sprout,
  Timer,
  TrendingUp,
  Triangle,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import {
  OLYMPIAD_DOCUMENT_TYPES,
  getOlympiadLevel,
  starsLabel,
  type OlympiadDocumentType,
  type OlympiadDomain,
} from '../../data/olympiadConfig';
import { cn } from '../../lib/utils';

/** Une icône par type de document, la même dans tous les niveaux. */
export const DOCUMENT_TYPE_ICONS: Record<OlympiadDocumentType, LucideIcon> = {
  'fiche-methode': BookOpen,
  'bon-depart': Sprout,
  ardoise: PencilLine,
  'chasse-erreurs': SearchCheck,
  entrainement: Dumbbell,
  'plus-loin': Mountain,
  defi: Trophy,
  'test-blanc': Timer,
  annale: Archive,
  'guide-seance': ClipboardList,
};

export const DOMAIN_ICONS: Record<OlympiadDomain, LucideIcon> = {
  algebre: Sigma,
  arithmetique: Hash,
  combinatoire: Shapes,
  geometrie: Triangle,
  analyse: TrendingUp,
};

export function LevelBadge({ levelId, className }: { levelId: string; className?: string }) {
  const level = getOlympiadLevel(levelId);
  if (!level) return null;
  return (
    <span className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white', level.color.solid, className)}>
      {level.name}
    </span>
  );
}

export function StarsBadge({ stars, className }: { stars?: number; className?: string }) {
  const label = starsLabel(stars);
  return (
    <span
      aria-label={`Difficulté : ${label.length} étoile${label.length > 1 ? 's' : ''} sur 4`}
      className={cn('inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent tracking-widest', className)}
    >
      {label}
    </span>
  );
}

export function DocumentTypeIcon({ type, className }: { type: OlympiadDocumentType; className?: string }) {
  const Icon = DOCUMENT_TYPE_ICONS[type];
  return (
    <span aria-hidden="true" className={cn('inline-flex items-center justify-center rounded-xl', OLYMPIAD_DOCUMENT_TYPES[type].className, className || 'w-9 h-9')}>
      <Icon className="w-[55%] h-[55%]" />
    </span>
  );
}

export function DocumentTypeBadge({ type, className }: { type: OlympiadDocumentType; className?: string }) {
  const Icon = DOCUMENT_TYPE_ICONS[type];
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold', OLYMPIAD_DOCUMENT_TYPES[type].className, className)}>
      <Icon className="w-3.5 h-3.5" />
      {OLYMPIAD_DOCUMENT_TYPES[type].label}
    </span>
  );
}
