/**
 * Petit cache mémoire pour les lectures publiques (cours d'un niveau, leçon, examens…).
 * Revenir sur une page déjà vue est instantané et coûte zéro lecture Firestore pendant 5 minutes.
 * Les écritures de l'admin vident le cache (voir saveCollectionDocument dans firestore.ts).
 * Désactivé pendant les tests : chaque test fournit ses propres données.
 */
const TTL_MS = 5 * 60 * 1000;
const isEnabled = () => import.meta.env.MODE !== 'test';

const cache = new Map<string, { expiresAt: number; value: Promise<unknown> }>();

export function cachedRead<T>(key: string, loader: () => Promise<T>): Promise<T> {
  if (!isEnabled()) {
    return loader();
  }

  const now = Date.now();
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as Promise<T>;
  }

  const value = loader().catch((error) => {
    // Une erreur n'est jamais gardée en mémoire : la prochaine visite réessaie.
    cache.delete(key);
    throw error;
  });
  cache.set(key, { expiresAt: now + TTL_MS, value });
  return value;
}

export function clearPublicCache() {
  cache.clear();
}
