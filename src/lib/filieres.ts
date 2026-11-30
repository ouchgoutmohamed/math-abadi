/** Couleurs des filières (pastilles et filtres) et filière mémorisée par niveau. */

const FILIERE_DOT_CLASSES: Record<string, string> = {
  sm: 'bg-blue-600',
  'sc-exp': 'bg-emerald-600',
  lsh: 'bg-violet-600',
  sp: 'bg-teal-600',
  eco: 'bg-brand-orange',
};

export function getFiliereDotClass(filiereId: string) {
  return FILIERE_DOT_CLASSES[filiereId] || 'bg-primary';
}

/** Valeur spéciale du filtre : toutes les filières, regroupées. */
export const ALL_FILIERES = 'toutes';

const rememberKey = (levelId: string) => `abadi-maths:filiere:${levelId}`;

export function readRememberedFiliere(levelId?: string) {
  if (!levelId) return '';
  try {
    return window.localStorage.getItem(rememberKey(levelId)) || '';
  } catch {
    return '';
  }
}

export function rememberFiliere(levelId: string | undefined, filiereId: string) {
  if (!levelId || !filiereId) return;
  try {
    window.localStorage.setItem(rememberKey(levelId), filiereId);
  } catch {
    // Navigation privée : le choix n'est simplement pas retenu.
  }
}
