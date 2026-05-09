import { firebaseRuntimeInfo } from '../../lib/firebase';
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

  return trimmedValue;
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

  return trimmedValue;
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

export function parseFirebaseErrorMessage(error: unknown) {
  if (error instanceof Error) {
    const rawMessage = error.message || '';

    if (
      rawMessage.includes('firebasestorage.googleapis.com') ||
      rawMessage.toLowerCase().includes('cors policy') ||
      rawMessage.includes('ERR_FAILED') ||
      rawMessage.includes('Supabase upload failed')
    ) {
      return 'Upload bloque par la configuration du storage. Si vous ne voulez pas gerer de storage maintenant, utilisez un lien public web dans Firestore.';
    }

    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: string;
        path?: string | null;
        operationType?: string;
      };

      if (parsed.error?.includes('Missing or insufficient permissions')) {
        const operation = parsed.operationType ? `Action bloquée: ${parsed.operationType}. ` : '';
        const path = parsed.path ? `Chemin: ${parsed.path}. ` : '';
        return `${operation}${path}Permissions insuffisantes dans Firebase. Vérifie le rôle admin dans users/{uid} ou l’autorisation dans adminAuthorizations/{email}, confirme VITE_FIREBASE_DATABASE_ID (base active: ${firebaseRuntimeInfo.firestoreDatabaseId}), puis redéploie les règles Firestore/Storage.`;
      }

      if (parsed.error?.includes('client is offline')) {
        return 'Firebase est hors ligne ou inaccessible. Vérifie la configuration du projet et ta connexion.';
      }

      if (
        parsed.error?.includes('firebasestorage.googleapis.com') ||
        parsed.error?.toLowerCase().includes('cors') ||
        parsed.error?.includes('storage/unknown') ||
        parsed.error?.includes('Supabase upload failed')
      ) {
        return 'Upload bloque par le storage configure. Si vous publiez via un lien web, colle simplement un lien public dans le champ prevu.';
      }

      if (parsed.error) {
        return parsed.path
          ? `${parsed.error} (chemin: ${parsed.path})`
          : parsed.error;
      }
    } catch {
      if (error.message) {
        return error.message;
      }
    }

    return error.message;
  }

  return 'Une erreur inconnue est survenue.';
}
