/**
 * Lecture des données publiées de Firestore depuis la fonction serveur Vercel, par l'API REST
 * publique : mêmes règles que le site (seuls les contenus « published » sont lisibles).
 */
const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0119614386';
const DATABASE_ID = process.env.FIREBASE_DATABASE_ID || 'ai-studio-e0739e51-9a37-4f5e-bdda-f858a3b0087c';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;

type FirestoreValue = Record<string, unknown>;

export type WithMeta<T> = T & { id: string; updateTime?: string };

function decode(value: FirestoreValue): unknown {
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return Number(value.doubleValue);
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) {
    const values = ((value.arrayValue as { values?: FirestoreValue[] }).values || []);
    return values.map(decode);
  }
  if ('mapValue' in value) {
    return decodeFields(((value.mapValue as { fields?: Record<string, FirestoreValue> }).fields) || {});
  }
  return undefined;
}

function decodeFields(fields: Record<string, FirestoreValue>) {
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)]));
}

function toEntity<T>(document: { name: string; fields?: Record<string, FirestoreValue>; updateTime?: string }): WithMeta<T> {
  return { ...(decodeFields(document.fields || {}) as T), id: document.name.split('/').pop() || '', updateTime: document.updateTime };
}

/** Documents publiés d'une collection, avec des filtres d'égalité en plus (ex. courseId). */
export async function queryPublished<T>(collection: string, filters: Record<string, string> = {}): Promise<Array<WithMeta<T>>> {
  const conditions = Object.entries({ status: 'published', ...filters }).map(([field, value]) => ({
    fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: value } },
  }));
  const response = await fetch(`${BASE}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: conditions.length === 1 ? conditions[0] : { compositeFilter: { op: 'AND', filters: conditions } },
        limit: 2000,
      },
    }),
  });
  if (!response.ok) throw new Error(`Firestore ${collection}: ${response.status}`);
  const rows = (await response.json()) as Array<{ document?: { name: string; fields?: Record<string, FirestoreValue>; updateTime?: string } }>;
  return rows.filter((row) => row.document).map((row) => toEntity<T>(row.document!));
}

/** Un document publié par son identifiant (null s'il n'existe pas ou n'est pas publié). */
export async function getPublished<T>(collection: string, id: string): Promise<WithMeta<T> | null> {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(id)) return null;
  const response = await fetch(`${BASE}/${collection}/${id}`);
  if (!response.ok) return null;
  const entity = toEntity<T & { status?: string }>(await response.json());
  return entity.status === 'published' ? entity : null;
}
