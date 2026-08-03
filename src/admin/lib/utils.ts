import type { FirestoreDate, MediaKind } from '../types';
import {
  getCycleLabel as getAcademicCycleLabel,
  getFiliereLabel as getAcademicFiliereLabel,
  getFiliereLabels as getAcademicFiliereLabels,
  getLevelLabel as getAcademicLevelLabel,
} from '../../data/academicConfig';

export function formatDate(value: FirestoreDate, fallback = 'N/A') {
  if (!value) {
    return fallback;
  }

  if (typeof value === 'string') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? fallback : date.toLocaleDateString('fr-FR');
  }

  if (value instanceof Date) {
    return value.toLocaleDateString('fr-FR');
  }

  if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toLocaleDateString('fr-FR');
  }

  return fallback;
}

export function formatFileSize(bytes?: number) {
  if (!bytes) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  let size = bytes;
  let index = 0;

  while (size >= 1024 && index < units.length - 1) {
    size /= 1024;
    index += 1;
  }

  return `${size.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function getCycleLabel(value?: string) {
  return getAcademicCycleLabel(value);
}

export function getLevelLabel(value?: string) {
  return getAcademicLevelLabel(value);
}

export function getFiliereLabel(value?: string) {
  return getAcademicFiliereLabel(value);
}

export function getFiliereLabels(value?: { filiereId?: string | null; filiereIds?: string[] | null }) {
  return getAcademicFiliereLabels(value);
}

export function getStatusLabel(status?: string) {
  return status === 'published' ? 'Publié' : 'Brouillon';
}

export function getStatusClasses(status?: string) {
  return status === 'published'
    ? 'bg-success-soft text-success'
    : 'bg-accent-soft text-accent';
}

export function getMediaKindFromMimeType(contentType: string): MediaKind {
  if (contentType.startsWith('image/')) {
    return 'image';
  }

  if (contentType === 'application/pdf') {
    return 'pdf';
  }

  if (contentType.startsWith('video/')) {
    return 'video';
  }

  return 'other';
}

// SECURITE (audit M-03) : seuls ces schemas d'URL sont acceptes.
// Sans ce filtre, une valeur `javascript:...` saisie dans un champ URL de l'admin etait
// rendue telle quelle dans un attribut href : React emet un avertissement mais ne bloque
// pas, ce qui ouvrait un XSS stocke declenche au clic d'un visiteur.
const SAFE_URL_SCHEMES = ['http:', 'https:', 'mailto:'];

export function sanitizeExternalUrl(value: string): string {
  const trimmed = (value || '').trim();

  if (!trimmed) {
    return '';
  }

  // Chemins internes relatifs : autorises tels quels.
  if (trimmed.startsWith('/')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return SAFE_URL_SCHEMES.includes(parsed.protocol) ? parsed.toString() : '';
  } catch {
    // Chaine non analysable (donc pas une URL absolue valide) : rejetee.
    return '';
  }
}

function getGoogleDriveFileId(value: string) {
  const patterns = [
    /drive\.google\.com\/file\/d\/([^/?]+)/i,
    /[?&]id=([^&]+)/i,
  ];

  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) {
      return match[1];
    }
  }

  return null;
}

export function normalizeExternalFileUrl(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return '';
  }

  const googleDriveFileId = getGoogleDriveFileId(trimmedValue);
  if (googleDriveFileId) {
    return `https://drive.google.com/uc?export=download&id=${googleDriveFileId}`;
  }

  return sanitizeExternalUrl(trimmedValue);
}

export function normalizeExternalImageUrl(value: string) {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return '';
  }

  const googleDriveFileId = getGoogleDriveFileId(trimmedValue);
  if (googleDriveFileId) {
    return `https://drive.google.com/thumbnail?id=${googleDriveFileId}&sz=w1600`;
  }

  return sanitizeExternalUrl(trimmedValue);
}

export function normalizeStringList(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function normalizeTagList(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function toMultilineString(items: string[]) {
  return items.join('\n');
}

export function toCommaSeparatedString(items: string[]) {
  return items.join(', ');
}

export function getInitials(name?: string | null, email?: string | null) {
  const source = name || email || 'Admin';
  return source
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * SECURITE (audit M-02) : ne renvoie plus aucun detail d'infrastructure.
 *
 * L'ancienne version reconstruisait un message affiche a l'ecran contenant l'identifiant du
 * projet Firebase, celui de la base Firestore active et les chemins exacts du modele
 * d'autorisation (`users/{uid}`, `adminAuthorizations/{email}`). C'etait exactement la
 * cartographie dont un attaquant a besoin. Le detail technique reste disponible en console
 * via `console.error` dans `handleFirestoreError`.
 */
export function parseFirebaseErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Une erreur inconnue est survenue.';
}
