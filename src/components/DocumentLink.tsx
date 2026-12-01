import React, { useCallback, useState } from 'react';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { trackFileDownload, trackFilePreview } from '../lib/stats';
import { DocumentPreview, type PreviewDocument } from './DocumentPreview';

type OpenPreview = (document: PreviewDocument) => void;

/**
 * Aperçu des documents d'une page (devoirs, examens, ressources…) :
 * « open » ouvre la fenêtre, « element » est la fenêtre à placer une fois dans la page.
 * « section » sert aux statistiques Google Analytics (« devoirs », « examens »…).
 */
export function useDocumentPreview(section: string) {
  const [current, setCurrent] = useState<PreviewDocument | null>(null);

  const open = useCallback<OpenPreview>(
    (document) => {
      setCurrent(document);
      trackFilePreview(section, document);
    },
    [section]
  );

  const element = (
    <DocumentPreview
      document={current}
      onClose={() => setCurrent(null)}
      onDownload={(document) => trackFileDownload(section, document)}
    />
  );

  return { open, element };
}

interface DocumentLinkProps {
  /** Lien de téléchargement du document. */
  url: string;
  /** Titre affiché dans la fenêtre d'aperçu. */
  title: string;
  /** « Sujet », « Corrigé »… */
  subtitle?: string;
  /** Format affiché dans la fenêtre (« Aperçu · PDF »). */
  format?: PreviewDocument['format'];
  onOpen: OpenPreview;
  /** Nom accessible quand le document s'ouvre en aperçu (« Devoir 1 : aperçu du sujet »). */
  previewLabel?: string;
  /** Nom accessible quand le document se télécharge directement. */
  downloadLabel?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Bouton d'un document : un fichier Google Drive s'ouvre en aperçu dans le site
 * (avec « Télécharger » et « Fermer ») ; les autres liens se téléchargent directement.
 */
export function DocumentLink({ url, title, subtitle, format, onOpen, previewLabel, downloadLabel, className, children }: DocumentLinkProps) {
  const previewUrl = getDrivePreviewUrl(url);

  if (previewUrl) {
    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={previewLabel}
        title="Aperçu avant téléchargement"
        onClick={() => onOpen({ title, subtitle, format, previewUrl, downloadUrl: url })}
        className={className}
      >
        {children}
      </button>
    );
  }

  return (
    <a href={url} target="_blank" rel="noopener noreferrer" aria-label={downloadLabel} className={className}>
      {children}
    </a>
  );
}
