import type { Cycle, Filiere, Level } from '../admin/types';

export const ACADEMIC_CYCLES = [
  {
    id: 'college',
    name: 'Collège',
    description: 'Enseignement collégial marocain.',
    order: 1,
    isActive: true,
  },
  {
    id: 'lycee',
    name: 'Lycée',
    description: 'Enseignement secondaire qualifiant marocain.',
    order: 2,
    isActive: true,
  },
] satisfies Cycle[];

export const ACADEMIC_LEVELS = [
  {
    id: '1apic',
    cycleId: 'college',
    name: '1ère année collège',
    description: 'Première année du collège.',
    order: 1,
    isActive: true,
  },
  {
    id: '2apic',
    cycleId: 'college',
    name: '2ème année collège',
    description: 'Deuxième année du collège.',
    order: 2,
    isActive: true,
  },
  {
    id: '3apic',
    cycleId: 'college',
    name: '3ème année collège',
    description: 'Troisième année du collège.',
    order: 3,
    isActive: true,
  },
  {
    id: 'tc',
    cycleId: 'lycee',
    name: 'Tronc commun',
    description: 'Tronc commun du lycée.',
    order: 4,
    isActive: true,
  },
  {
    id: '1bac',
    cycleId: 'lycee',
    name: '1ère année baccalauréat',
    description: 'Première année du baccalauréat.',
    order: 5,
    isActive: true,
  },
  {
    id: '2bac',
    cycleId: 'lycee',
    name: '2ème année baccalauréat',
    description: 'Deuxième année du baccalauréat.',
    order: 6,
    isActive: true,
  },
] satisfies Level[];

export const ACADEMIC_FILIERES = [
  {
    id: 'sm',
    name: 'Sciences Mathématiques',
    shortName: 'SM',
    description: 'Filière scientifique orientée mathématiques.',
    levelIds: ['1bac', '2bac'],
    isActive: true,
    order: 1,
  },
  {
    id: 'sc-exp',
    name: 'Sciences Expérimentales',
    shortName: 'SE',
    description: 'Filière sciences expérimentales.',
    levelIds: ['1bac'],
    isActive: true,
    order: 2,
  },
  {
    id: 'lsh',
    name: 'Lettres et Sciences Humaines',
    shortName: 'LSH',
    description: 'Filière lettres et sciences humaines.',
    levelIds: ['1bac'],
    isActive: true,
    order: 3,
  },
  {
    id: 'sp',
    name: 'Sciences Expérimentales (PC/SVT)',
    shortName: 'PC/SVT',
    description: 'Filières sciences physiques (PC) et sciences de la vie et de la Terre (SVT).',
    levelIds: ['2bac'],
    isActive: true,
    order: 4,
  },
  {
    id: 'eco',
    name: 'Sciences Économiques',
    shortName: 'ÉCO',
    description: 'Filière sciences économiques.',
    levelIds: ['2bac'],
    isActive: true,
    order: 5,
  },
] satisfies Filiere[];

type AcademicSelection = {
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
  filiereIds?: string[];
};

type FiliereRequirement = 'hidden' | 'optional' | 'required';

export function getAcademicCycles() {
  return [...ACADEMIC_CYCLES];
}

export function getAcademicLevels(cycleId?: string) {
  return cycleId ? ACADEMIC_LEVELS.filter((level) => level.cycleId === cycleId) : [...ACADEMIC_LEVELS];
}

export function getAcademicFilieres(levelId?: string) {
  return levelId
    ? ACADEMIC_FILIERES.filter((filiere) => filiere.levelIds.includes(levelId))
    : [...ACADEMIC_FILIERES];
}

export function getAcademicCycle(cycleId?: string | null) {
  return ACADEMIC_CYCLES.find((cycle) => cycle.id === cycleId) || null;
}

export function getAcademicLevel(levelId?: string | null) {
  return ACADEMIC_LEVELS.find((level) => level.id === levelId) || null;
}

export function getAcademicFiliere(filiereId?: string | null) {
  return ACADEMIC_FILIERES.find((filiere) => filiere.id === filiereId) || null;
}

function isLyceeCycle(cycleId?: string | null) {
  return cycleId === 'lycee';
}

export function getCycleLabel(cycleId?: string | null) {
  return getAcademicCycle(cycleId)?.name || cycleId || 'Non défini';
}

export function getLevelLabel(levelId?: string | null) {
  return getAcademicLevel(levelId)?.name || levelId || 'Non défini';
}

export function getFiliereLabel(filiereId?: string | null) {
  return getAcademicFiliere(filiereId)?.name || filiereId || '';
}

export function getFiliereIds(selection?: { filiereId?: string | null; filiereIds?: string[] | null }) {
  const ids = selection?.filiereIds?.length ? selection.filiereIds : selection?.filiereId ? [selection.filiereId] : [];
  return Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
}

export function getFiliereLabels(selection?: { filiereId?: string | null; filiereIds?: string[] | null }) {
  return getFiliereIds(selection).map((id) => getFiliereLabel(id)).filter(Boolean);
}

export function matchesFiliere(
  selection: { filiereId?: string | null; filiereIds?: string[] | null },
  filiereId?: string | null
) {
  return !filiereId || getFiliereIds(selection).includes(filiereId);
}

export function getFiliereRequirement(selection: AcademicSelection): FiliereRequirement {
  if (!selection.cycleId || !selection.levelId || !isLyceeCycle(selection.cycleId)) {
    return 'hidden';
  }

  if (selection.levelId === '1bac' || selection.levelId === '2bac') {
    return 'required';
  }

  return 'hidden';
}

export function shouldShowFiliereField(selection: AcademicSelection) {
  return getFiliereRequirement(selection) !== 'hidden';
}

export function sanitizeAcademicSelection<T extends AcademicSelection>(selection: T): T {
  const resolvedCycleId =
    getAcademicCycle(selection.cycleId)?.id ||
    getAcademicLevel(selection.levelId)?.cycleId ||
    ACADEMIC_CYCLES[0]?.id ||
    '';
  const availableLevels = getAcademicLevels(resolvedCycleId);
  const resolvedLevelId =
    availableLevels.find((level) => level.id === selection.levelId)?.id ||
    availableLevels[0]?.id ||
    '';
  const requirement = getFiliereRequirement({ cycleId: resolvedCycleId, levelId: resolvedLevelId });
  const availableFilieres = getAcademicFilieres(resolvedLevelId);
  const resolvedFiliereId =
    requirement === 'hidden'
      ? ''
      : availableFilieres.find((filiere) => filiere.id === selection.filiereId)?.id || '';
  const resolvedFiliereIds =
    requirement === 'hidden'
      ? []
      : getFiliereIds(selection).filter((id) => availableFilieres.some((filiere) => filiere.id === id));

  return {
    ...selection,
    cycleId: resolvedCycleId,
    levelId: resolvedLevelId,
    filiereId: resolvedFiliereId,
    filiereIds: resolvedFiliereIds,
  };
}
