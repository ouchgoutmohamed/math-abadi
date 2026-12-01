import React from 'react';
import { RotateCcw } from 'lucide-react';
import {
  getAcademicCycles,
  getAcademicFilieres,
  getAcademicLevel,
  getAcademicLevels,
  getFiliereIds,
} from '../../data/academicConfig';

/** Élément rattaché au programme (cours, devoir, ressource, examen). */
export interface AcademicFields {
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  filiereIds?: string[];
  courseId?: string;
}

/** Chaîne vide = « tous ». */
export interface AdminAcademicSelection {
  cycleId: string;
  levelId: string;
  filiereId: string;
}

export const EMPTY_ACADEMIC_SELECTION: AdminAcademicSelection = { cycleId: '', levelId: '', filiereId: '' };

const byOrder = <T extends { order: number }>(left: T, right: T) => left.order - right.order;
const activeCycles = () => getAcademicCycles().filter((cycle) => cycle.isActive).sort(byOrder);
const activeLevels = (cycleId?: string) => getAcademicLevels(cycleId).filter((level) => level.isActive).sort(byOrder);
const activeFilieres = (levelId: string) => getAcademicFilieres(levelId).filter((filiere) => filiere.isActive).sort(byOrder);

/**
 * Devoirs et ressources anciens n'ont parfois que le cours : on reprend alors
 * le cycle, le niveau et les filières de ce cours.
 */
export function withCourseFallback<T extends AcademicFields>(item: T, courses: Map<string, AcademicFields>): AcademicFields {
  const course = item.courseId ? courses.get(item.courseId) : undefined;
  const hasOwnFilieres = getFiliereIds(item).length > 0;
  return {
    cycleId: item.cycleId || course?.cycleId,
    levelId: item.levelId || course?.levelId,
    filiereId: hasOwnFilieres ? item.filiereId : course?.filiereId,
    filiereIds: hasOwnFilieres ? item.filiereIds : course?.filiereIds,
  };
}

export function matchesAdminSelection(item: AcademicFields, selection: AdminAcademicSelection) {
  const cycleId = item.cycleId || getAcademicLevel(item.levelId)?.cycleId || '';
  if (selection.cycleId && cycleId !== selection.cycleId) return false;
  if (selection.levelId && item.levelId !== selection.levelId) return false;
  if (selection.filiereId && !getFiliereIds(item).includes(selection.filiereId)) return false;
  return true;
}

/**
 * Valeur de filtre gardée pendant la session : après « Modifier » puis
 * « Enregistrer », on retrouve la liste filtrée comme on l'avait laissée.
 */
export function usePersistentFilter<T extends object>(key: string, initial: T): [T, (next: T) => void] {
  const storageKey = `admin-filter:${key}`;
  const [value, setValue] = React.useState<T>(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      return saved ? { ...initial, ...JSON.parse(saved) } : initial;
    } catch {
      return initial;
    }
  });

  const update = React.useCallback(
    (next: T) => {
      setValue(next);
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Stockage indisponible : le filtre marche quand même, sans mémoire.
      }
    },
    [storageKey]
  );

  return [value, update];
}

export const filterSelectClass =
  'px-4 py-2 bg-surface-muted border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary disabled:opacity-50';

interface AcademicSelectsProps {
  items: AcademicFields[];
  selection: AdminAcademicSelection;
  onChange: (next: AdminAcademicSelection) => void;
}

/** Trois listes déroulantes : Cycle → Niveau → Filière, avec le nombre d'éléments. */
export function AcademicSelects({ items, selection, onChange }: AcademicSelectsProps) {
  const count = (partial: Partial<AdminAcademicSelection>) =>
    items.filter((item) => matchesAdminSelection(item, { ...EMPTY_ACADEMIC_SELECTION, ...partial })).length;

  const levels = activeLevels(selection.cycleId || undefined);
  const filieres = selection.levelId ? activeFilieres(selection.levelId) : [];

  return (
    <>
      <select
        aria-label="Cycle"
        value={selection.cycleId}
        onChange={(event) => onChange({ cycleId: event.target.value, levelId: '', filiereId: '' })}
        className={filterSelectClass}
      >
        <option value="">Tous les cycles</option>
        {activeCycles().map((cycle) => (
          <option key={cycle.id} value={cycle.id}>
            {cycle.name} ({count({ cycleId: cycle.id })})
          </option>
        ))}
      </select>

      <select
        aria-label="Niveau"
        value={selection.levelId}
        onChange={(event) => {
          const levelId = event.target.value;
          const cycleId = levelId ? getAcademicLevel(levelId)?.cycleId || selection.cycleId : selection.cycleId;
          onChange({ cycleId, levelId, filiereId: '' });
        }}
        className={filterSelectClass}
      >
        <option value="">Tous les niveaux</option>
        {levels.map((level) => (
          <option key={level.id} value={level.id}>
            {level.name} ({count({ levelId: level.id })})
          </option>
        ))}
      </select>

      {filieres.length > 0 ? (
        <select
          aria-label="Filière"
          value={selection.filiereId}
          onChange={(event) => onChange({ ...selection, filiereId: event.target.value })}
          className={filterSelectClass}
        >
          <option value="">Toutes les filières</option>
          {filieres.map((filiere) => (
            <option key={filiere.id} value={filiere.id}>
              {filiere.shortName ? `${filiere.shortName} — ${filiere.name}` : filiere.name} (
              {count({ levelId: selection.levelId, filiereId: filiere.id })})
            </option>
          ))}
        </select>
      ) : null}
    </>
  );
}

interface FilterResultProps {
  shown: number;
  total: number;
  isFiltered: boolean;
  onReset: () => void;
}

/** « 12 sur 40 » et bouton pour tout effacer. */
export function FilterResult({ shown, total, isFiltered, onReset }: FilterResultProps) {
  return (
    <div className="flex items-center gap-3 md:ml-auto text-sm text-text-secondary whitespace-nowrap">
      <span>
        <strong className="text-text-primary">{shown}</strong> sur {total}
      </span>
      {isFiltered ? (
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold text-text-secondary hover:text-primary hover:bg-surface-strong"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Effacer les filtres
        </button>
      ) : null}
    </div>
  );
}
