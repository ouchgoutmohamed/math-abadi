import type { FirestoreDate, MediaKind } from '../types';

const cycleLabels: Record<string, string> = {
  college: 'Collège',
  lycee: 'Lycée',
};

const levelLabels: Record<string, string> = {
  '1apic': '1ère année Collège',
  '2apic': '2ème année Collège',
  '3apic': '3ème année Collège',
  tc: 'Tronc Commun',
  '1bac': '1ère année Bac',
  '2bac': '2ème année Bac',
};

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
  if (!value) {
    return 'Non défini';
  }

  return cycleLabels[value] || value;
}

export function getLevelLabel(value?: string) {
  if (!value) {
    return 'Non défini';
  }

  return levelLabels[value] || value;
}

export function getStatusLabel(status?: string) {
  return status === 'published' ? 'Publié' : 'Brouillon';
}

export function getStatusClasses(status?: string) {
  return status === 'published'
    ? 'bg-green-50 text-green-700'
    : 'bg-orange-50 text-orange-700';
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
      return 'Upload bloqué par la configuration du storage. Vérifie en priorité VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, le bucket public utilisé et ses policies.';
    }

    try {
      const parsed = JSON.parse(rawMessage) as {
        error?: string;
        path?: string | null;
        operationType?: string;
      };

      if (parsed.error?.includes('Missing or insufficient permissions')) {
        return 'Permissions insuffisantes dans Firebase. Vérifie le rôle admin dans Firestore et redéploie les règles de sécurité.';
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
        return 'Upload bloqué par le storage configuré. Vérifie VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, le bucket et ses policies côté Supabase/Vercel.';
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
