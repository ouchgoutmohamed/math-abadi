import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, GraduationCap } from 'lucide-react';
import { getAcademicCycles, getAcademicFilieres, getAcademicLevels } from '../data/academicConfig';
import { getFiliereDotClass } from '../lib/filieres';
import { cn } from '../lib/utils';
import { SegmentedFilter } from './SegmentedFilter';
import { lessonPath, levelPath as sectionPath } from '../lib/seoRoutes';

interface ProgrammeExplorerProps {
  /**
   * menu : panneau compact du menu « Cours » ;
   * page : page Programme (cartes) ;
   * home : les deux cycles côte à côte, sans bascule.
   */
  variant: 'menu' | 'page' | 'home';
  defaultCycleId?: string;
  onNavigate?: () => void;
  onCycleChange?: (cycleId: string) => void;
}

const cycles = getAcademicCycles()
  .filter((cycle) => cycle.isActive)
  .sort((left, right) => left.order - right.order);

function levelsOf(cycleId: string) {
  return getAcademicLevels(cycleId)
    .filter((level) => level.isActive)
    .sort((left, right) => left.order - right.order);
}

function filieresOf(levelId: string) {
  return getAcademicFilieres(levelId)
    .filter((filiere) => filiere.isActive)
    .sort((left, right) => left.order - right.order);
}

function LevelEntry({
  cycleId,
  levelId,
  name,
  compact,
  onNavigate,
}: {
  cycleId: string;
  levelId: string;
  name: string;
  compact: boolean;
  onNavigate?: () => void;
}) {
  const levelPath = sectionPath(levelId);
  const filieres = filieresOf(levelId);

  return (
    <li
      className={cn(
        'rounded-2xl border border-border-light bg-surface transition-all hover:border-primary/40 hover:shadow-sm',
        compact ? 'p-3' : 'p-4'
      )}
    >
      <Link
        to={levelPath}
        onClick={onNavigate}
        className={cn(
          'group flex items-center justify-between gap-3 font-bold text-text-primary hover:text-primary transition-colors',
          compact ? 'text-sm' : 'text-base'
        )}
      >
        <span>{name}</span>
        <ChevronRight className="w-4 h-4 text-text-faint group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
      </Link>
      {filieres.length > 0 ? (
        <div className={cn('flex flex-wrap gap-1.5', compact ? 'mt-2' : 'mt-3')} aria-label={`Filières de ${name}`}>
          {filieres.map((filiere) => (
            <Link
              key={filiere.id}
              to={sectionPath(levelId, filiere.id)}
              onClick={onNavigate}
              title={filiere.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-muted px-2.5 py-1 text-xs font-bold text-text-secondary hover:border-primary hover:text-primary transition-colors"
            >
              <span aria-hidden="true" className={cn('w-1.5 h-1.5 rounded-full', getFiliereDotClass(filiere.id))} />
              {compact ? filiere.shortName || filiere.name : filiere.name}
            </Link>
          ))}
        </div>
      ) : null}
    </li>
  );
}

function CycleColumn({ cycleId, compact, onNavigate }: { cycleId: string; compact: boolean; onNavigate?: () => void }) {
  return (
    <ul className={cn('grid gap-2', !compact && 'gap-3')}>
      {levelsOf(cycleId).map((level) => (
        <LevelEntry
          key={level.id}
          cycleId={cycleId}
          levelId={level.id}
          name={level.name}
          compact={compact}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

/** Accès au programme : Collège | Lycée, puis les niveaux, puis les filières en un clic. */
export function ProgrammeExplorer({ variant, defaultCycleId, onNavigate, onCycleChange }: ProgrammeExplorerProps) {
  const [cycleId, setCycleId] = useState(
    cycles.some((cycle) => cycle.id === defaultCycleId) ? (defaultCycleId as string) : cycles[0]?.id || ''
  );

  if (variant === 'home') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {cycles.map((cycle, index) => (
          <div key={cycle.id} className="bg-surface p-6 md:p-8 rounded-[32px] border border-border shadow-sm hover:shadow-xl transition-all">
            <div className="flex items-center gap-4 mb-6">
              <div
                className={cn(
                  'w-14 h-14 rounded-2xl flex items-center justify-center shrink-0',
                  index === 0 ? 'bg-primary' : 'bg-secondary'
                )}
              >
                {index === 0 ? <GraduationCap className="text-white w-7 h-7" /> : <BookOpen className="text-white w-7 h-7" />}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-text-primary">
                  <Link to={`/curriculum?cycle=${cycle.id}`} className="hover:text-primary transition-colors">
                    {cycle.name}
                  </Link>
                </h2>
                <p className="text-text-secondary text-sm">Programme officiel marocain</p>
              </div>
            </div>
            <CycleColumn cycleId={cycle.id} compact={false} onNavigate={onNavigate} />
          </div>
        ))}
      </div>
    );
  }

  const compact = variant === 'menu';
  return (
    <div className={cn('space-y-4', !compact && 'space-y-6')}>
      <SegmentedFilter
        label="Cycle"
        size={compact ? 'sm' : 'md'}
        value={cycleId}
        onChange={(value) => {
          setCycleId(value);
          onCycleChange?.(value);
        }}
        options={cycles.map((cycle) => ({ value: cycle.id, label: cycle.name }))}
      />
      {compact ? (
        <CycleColumn cycleId={cycleId} compact onNavigate={onNavigate} />
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {levelsOf(cycleId).map((level) => (
            <LevelEntry
              key={level.id}
              cycleId={cycleId}
              levelId={level.id}
              name={level.name}
              compact={false}
              onNavigate={onNavigate}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
