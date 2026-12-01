import {
  DEVOIR_KIND_OPTIONS,
  type DevoirDocument,
  type DevoirKind,
  type DevoirPart,
  type Exercise,
} from '../admin/types';

export const DEVOIR_FORMATS = [
  { key: 'pdfUrl', format: 'pdf', label: 'PDF' },
  { key: 'wordUrl', format: 'word', label: 'Word' },
  { key: 'latexUrl', format: 'latex', label: 'LaTeX' },
] as const;

const KIND_ORDER: Record<DevoirKind, number> = { maison: 0, surveille: 1, autre: 2 };

/** Seuls les liens web (http/https) sont affichés. */
function safeUrl(value?: string) {
  const url = value?.trim() || '';
  return /^https?:\/\//i.test(url) ? url : '';
}

/** « Devoir maison n°1 » → maison, « Devoir surveillé n°2 » → surveillé. */
export function inferDevoirKind(title: string): DevoirKind {
  const text = title.toLowerCase();
  if (/maison|\bdm\b/.test(text)) return 'maison';
  if (/surveill|\bds\b|contr[ôo]le/.test(text)) return 'surveille';
  return 'autre';
}

function hasLink(document: DevoirDocument) {
  return Boolean(document.pdfUrl || document.wordUrl || document.latexUrl);
}

/**
 * Documents du devoir, nettoyés. Un ancien devoir (sans liste de documents) donne
 * deux lignes : son sujet (énoncé) et son corrigé, en PDF.
 */
export function getDevoirDocuments(exercise: Pick<Exercise, 'title' | 'documents' | 'fileUrl' | 'correctionUrl'>): DevoirDocument[] {
  const documents = (exercise.documents || [])
    .map((document) => ({
      kind: (DEVOIR_KIND_OPTIONS.some((option) => option.value === document.kind) ? document.kind : 'autre') as DevoirKind,
      version: Number.isFinite(document.version) && document.version > 0 ? Math.floor(document.version) : 1,
      part: (document.part === 'corrige' ? 'corrige' : 'enonce') as DevoirPart,
      label: document.label?.trim() || '',
      pdfUrl: safeUrl(document.pdfUrl),
      wordUrl: safeUrl(document.wordUrl),
      latexUrl: safeUrl(document.latexUrl),
    }))
    .filter(hasLink);

  if (documents.length > 0) {
    return documents;
  }

  const kind = inferDevoirKind(exercise.title || '');
  const legacy: DevoirDocument[] = [];
  const fileUrl = safeUrl(exercise.fileUrl);
  const correctionUrl = safeUrl(exercise.correctionUrl);
  if (fileUrl) legacy.push({ kind, version: 1, part: 'enonce', pdfUrl: fileUrl });
  if (correctionUrl) legacy.push({ kind, version: 1, part: 'corrige', pdfUrl: correctionUrl });
  return legacy;
}

export interface DevoirVariant {
  key: string;
  kind: DevoirKind;
  version: number;
  /** « Devoir maison », « Devoir surveillé – Version 2 »… */
  label: string;
  enonce?: DevoirDocument;
  corrige?: DevoirDocument;
}

function kindLabel(kind: DevoirKind, label?: string) {
  if (kind === 'autre') return label || 'Document';
  return DEVOIR_KIND_OPTIONS.find((option) => option.value === kind)?.label || 'Devoir';
}

/**
 * Regroupe les documents par version : devoir maison d'abord, puis devoir surveillé
 * (version 1, 2…), puis les autres. Chaque version a son énoncé et son corrigé.
 * « Version N » n'est affiché que s'il y a plusieurs versions (ou une version 2 et plus).
 */
export function groupDevoirVariants(documents: DevoirDocument[]): DevoirVariant[] {
  const variants = new Map<string, DevoirVariant>();

  for (const document of documents) {
    const name = document.kind === 'autre' ? (document.label || '').toLowerCase() : '';
    const key = `${document.kind}:${name}:${document.version}`;
    let variant = variants.get(key);
    if (!variant) {
      variant = { key, kind: document.kind, version: document.version, label: kindLabel(document.kind, document.label) };
      variants.set(key, variant);
    }
    // Premier document de chaque partie : les doublons éventuels sont ignorés.
    if (document.part === 'enonce' && !variant.enonce) variant.enonce = document;
    if (document.part === 'corrige' && !variant.corrige) variant.corrige = document;
  }

  const list = [...variants.values()].sort(
    (left, right) =>
      KIND_ORDER[left.kind] - KIND_ORDER[right.kind] ||
      left.label.localeCompare(right.label, 'fr') ||
      left.version - right.version
  );

  return list.map((variant) => {
    const siblings = list.filter((other) => other.kind === variant.kind && other.label === variant.label);
    const showVersion = siblings.length > 1 || variant.version > 1;
    return showVersion ? { ...variant, label: `${variant.label} – Version ${variant.version}` } : variant;
  });
}

/** Lien principal d'un document (PDF, sinon Word, sinon LaTeX). */
export function getMainDocumentUrl(document?: DevoirDocument) {
  return document?.pdfUrl || document?.wordUrl || document?.latexUrl || '';
}

/** Anciens champs « Sujet » et « Corrigé », gardés pour les listes qui n'ont qu'un bouton. */
export function getLegacyDevoirLinks(documents: DevoirDocument[]) {
  const variants = groupDevoirVariants(documents);
  const firstEnonce = variants.find((variant) => variant.enonce)?.enonce;
  const firstCorrige = variants.find((variant) => variant.corrige)?.corrige;
  return { fileUrl: getMainDocumentUrl(firstEnonce), correctionUrl: getMainDocumentUrl(firstCorrige) };
}

/** Formats présents dans le devoir (« PDF », « Word », « LaTeX »). */
export function getDevoirFormats(documents: DevoirDocument[]) {
  return DEVOIR_FORMATS.filter((format) => documents.some((document) => document[format.key])).map((format) => format.label);
}
