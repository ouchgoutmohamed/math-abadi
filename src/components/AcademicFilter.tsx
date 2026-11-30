import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevel,
  getAcademicLevels,
  getFiliereIds,
} from '../data/academicConfig';
import { getFiliereDotClass, readRememberedFiliere, rememberFiliere } from '../lib/filieres';
import { SegmentedFilter } from './SegmentedFilter';

/** Élément rattaché au programme : devoir, examen, sujet d'olympiade… */
export interface AcademicItem {
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  filiereIds?: string[];
}

/** Chaîne vide = « tous ». */
export interface AcademicSelection {
  cycleId: string;
  levelId: string;
  filiereId: string;
}

const ALL = 'tous';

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

export function resolveCycleId(item: AcademicItem) {
  return item.cycleId || getAcademicLevel(item.levelId)?.cycleId || '';
}

export function matchesAcademicSelection(item: AcademicItem, selection: AcademicSelection) {
  if (selection.cycleId && resolveCycleId(item) !== selection.cycleId) return false;
  if (selection.levelId && item.levelId !== selection.levelId) return false;
  if (selection.filiereId && !getFiliereIds(item).includes(selection.filiereId)) return false;
  return true;
}

/**
 * Le choix Cycle / Niveau / Filière est gardé dans l'adresse de la page
 * (?cycle=lycee&niveau=1bac&filiere=sm) : il se partage et survit au bouton Retour.
 */
export function useAcademicSelection(): [AcademicSelection, (next: AcademicSelection) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const selection = useMemo<AcademicSelection>(() => {
    const cycleId = cycles.some((cycle) => cycle.id === searchParams.get('cycle')) ? (searchParams.get('cycle') as string) : '';
    const levelParam = searchParams.get('niveau') || '';
    const levelId = cycleId && levelsOf(cycleId).some((level) => level.id === levelParam) ? levelParam : '';
    const filiereParam = searchParams.get('filiere') || '';
    const filiereId = levelId && filieresOf(levelId).some((filiere) => filiere.id === filiereParam) ? filiereParam : '';
    return { cycleId, levelId, filiereId };
  }, [searchParams]);

  const setSelection = (next: AcademicSelection) => {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of [
      ['cycle', next.cycleId],
      ['niveau', next.levelId],
      ['filiere', next.filiereId],
    ] as const) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    setSearchParams(params, { replace: true });
  };

  return [selection, setSelection];
}

interface AcademicFilterProps {
  items: AcademicItem[];
  selection: AcademicSelection;
  onChange: (next: AcademicSelection) => void;
}

/** Filtre Cycle → Niveau → Filière, dans le style de la bascule Élève / Professeur. */
export function AcademicFilter({ items, selection, onChange }: AcademicFilterProps) {
  const countFor = (partial: Partial<AcademicSelection>) =>
    items.filter((item) => matchesAcademicSelection(item, { cycleId: '', levelId: '', filiereId: '', ...partial })).length;

  const levels = selection.cycleId ? levelsOf(selection.cycleId) : [];
  const filieres = selection.levelId ? filieresOf(selection.levelId) : [];

  const chooseLevel = (levelId: string) => {
    if (!levelId) {
      onChange({ ...selection, levelId: '', filiereId: '' });
      return;
    }
    // Entrée fluide : on reprend la filière choisie la dernière fois pour ce niveau.
    const remembered = readRememberedFiliere(levelId);
    const keepRemembered =
      filieresOf(levelId).some((filiere) => filiere.id === remembered) &&
      countFor({ cycleId: selection.cycleId, levelId, filiereId: remembered }) > 0;
    onChange({ ...selection, levelId, filiereId: keepRemembered ? remembered : '' });
  };

  const chooseFiliere = (filiereId: string) => {
    if (filiereId) rememberFiliere(selection.levelId, filiereId);
    onChange({ ...selection, filiereId });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Cycle</div>
        <SegmentedFilter
          label="Cycle"
          value={selection.cycleId || ALL}
          onChange={(value) => onChange({ cycleId: value === ALL ? '' : value, levelId: '', filiereId: '' })}
          options={[
            { value: ALL, label: 'Tous', count: items.length },
            ...cycles.map((cycle) => {
              const count = countFor({ cycleId: cycle.id });
              return { value: cycle.id, label: cycle.name, count, disabled: count === 0, hint: count === 0 ? 'Bientôt disponible' : undefined };
            }),
          ]}
        />
      </div>

      {levels.length > 0 ? (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Niveau</div>
          <SegmentedFilter
            label="Niveau"
            value={selection.levelId || ALL}
            onChange={(value) => chooseLevel(value === ALL ? '' : value)}
            options={[
              { value: ALL, label: 'Tous les niveaux' },
              ...levels.map((level) => {
                const count = countFor({ cycleId: selection.cycleId, levelId: level.id });
                return { value: level.id, label: level.name, count, disabled: count === 0, hint: count === 0 ? 'Bientôt disponible' : undefined };
              }),
            ]}
          />
        </div>
      ) : null}

      {filieres.length > 0 ? (
        <div className="space-y-2">
          <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">Filière</div>
          <SegmentedFilter
            label="Filière"
            value={selection.filiereId || ALL}
            onChange={(value) => chooseFiliere(value === ALL ? '' : value)}
            options={[
              { value: ALL, label: 'Toutes' },
              ...filieres.map((filiere) => {
                const count = countFor({ cycleId: selection.cycleId, levelId: selection.levelId, filiereId: filiere.id });
                return {
                  value: filiere.id,
                  label: filiere.name,
                  dotClass: getFiliereDotClass(filiere.id),
                  count,
                  disabled: count === 0,
                  hint: count === 0 ? 'Bientôt disponible' : undefined,
                };
              }),
            ]}
          />
        </div>
      ) : null}
    </div>
  );
}
