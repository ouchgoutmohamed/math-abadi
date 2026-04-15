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
    description: 'Filière scientifique orientée mathématiques.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 1,
  },
  {
    id: 'sp',
    name: 'Sciences Physiques',
    description: 'Filière scientifique orientée physique.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 2,
  },
  {
    id: 'svt',
    name: 'Sciences de la Vie et de la Terre',
    description: 'Filière SVT.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 3,
  },
  {
    id: 'ste',
    name: 'Sciences et Technologies Électriques',
    description: 'Filière technologique électrique.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 4,
  },
  {
    id: 'stm',
    name: 'Sciences et Technologies Mécaniques',
    description: 'Filière technologique mécanique.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 5,
  },
  {
    id: 'eco',
    name: 'Sciences Économiques',
    description: 'Filière sciences économiques.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 6,
  },
  {
    id: 'sgc',
    name: 'Sciences de Gestion Comptable',
    description: 'Filière gestion comptable.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 7,
  },
  {
    id: 'lettres',
    name: 'Lettres',
    description: 'Filière littéraire.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 8,
  },
  {
    id: 'sh',
    name: 'Sciences Humaines',
    description: 'Filière sciences humaines.',
    levelIds: ['tc', '1bac', '2bac'],
    isActive: true,
    order: 9,
  },
] satisfies Filiere[];

export type AcademicSelection = {
  cycleId?: string;
  levelId?: string;
  filiereId?: string;
};

export type FiliereRequirement = 'hidden' | 'optional' | 'required';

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

export function isCollegeCycle(cycleId?: string | null) {
  return cycleId === 'college';
}

export function isLyceeCycle(cycleId?: string | null) {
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

export function getFiliereRequirement(selection: AcademicSelection): FiliereRequirement {
  if (!selection.cycleId || !selection.levelId || !isLyceeCycle(selection.cycleId)) {
    return 'hidden';
  }

  if (selection.levelId === 'tc') {
    return 'optional';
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

  return {
    ...selection,
    cycleId: resolvedCycleId,
    levelId: resolvedLevelId,
    filiereId: resolvedFiliereId,
  };
}

