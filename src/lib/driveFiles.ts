/**
 * Liens Google Drive des documents : aperçu dans le site et miniature de la première page.
 *
 * Formes reconnues :
 * - https://drive.google.com/uc?export=download&id=ID (forme habituelle du site)
 * - https://drive.google.com/open?id=ID, https://drive.google.com/thumbnail?id=ID
 * - https://drive.google.com/file/d/ID/view
 * - https://docs.google.com/document/d/ID/edit (et presentation, spreadsheets)
 */

const DRIVE_HOSTS = new Set(['drive.google.com', 'docs.google.com', 'drive.usercontent.google.com']);
const FILE_ID = /^[A-Za-z0-9_-]{10,}$/;
const PATH_ID = /\/(?:file|document|presentation|spreadsheets)\/(?:u\/\d+\/)?d\/([A-Za-z0-9_-]{10,})/;

/** Identifiant du fichier Drive, ou null si le lien n'est pas un lien Google Drive. */
export function getDriveFileId(url?: string | null): string | null {
  if (!url) return null;

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return null;
  }
  if (!DRIVE_HOSTS.has(parsed.hostname)) return null;

  const fromPath = parsed.pathname.match(PATH_ID)?.[1];
  if (fromPath) return fromPath;

  const fromQuery = parsed.searchParams.get('id');
  return fromQuery && FILE_ID.test(fromQuery) ? fromQuery : null;
}

/** Page d'aperçu Google Drive, faite pour être affichée dans une iframe. */
export function getDrivePreviewUrl(url?: string | null): string | null {
  const id = getDriveFileId(url);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

/** Image de la première page du document. */
export function getDriveThumbnailUrl(url?: string | null, width = 400): string | null {
  const id = getDriveFileId(url);
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w${width}` : null;
}
