import React, { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText, FileType2, Loader2, X } from 'lucide-react';
import { cn } from '../lib/utils';

export interface PreviewDocument {
  /** « Cours », « Résumé – Série 2 », « Devoir n°1 »… */
  title: string;
  /** Format connu (documents de la leçon) ; sinon on affiche `subtitle`. */
  format?: 'pdf' | 'word';
  /** « Sujet », « Corrigé »… */
  subtitle?: string;
  /** Page d'aperçu (Google Drive /preview) affichée dans l'iframe. */
  previewUrl: string;
  /** Lien de téléchargement habituel. */
  downloadUrl: string;
}

interface DocumentPreviewProps {
  document: PreviewDocument | null;
  onClose: () => void;
  /** Clic sur « Télécharger » (statistiques). */
  onDownload?: (document: PreviewDocument) => void;
}

const FORMAT_LABELS = { pdf: 'PDF', word: 'Word' } as const;

/**
 * Fenêtre d'aperçu d'un document avant téléchargement :
 * plein écran sur téléphone, grande fenêtre centrée sur ordinateur.
 */
export function DocumentPreview({ document: previewed, onClose, onDownload }: DocumentPreviewProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [isFrameLoading, setIsFrameLoading] = useState(true);
  const isOpen = Boolean(previewed);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    setIsFrameLoading(true);
  }, [previewed?.previewUrl]);

  useEffect(() => {
    if (!isOpen) return;

    const previouslyFocused = window.document.activeElement as HTMLElement | null;
    const { overflow } = window.document.body.style;
    window.document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      // Garde le focus clavier dans la fenêtre.
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), iframe');
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = window.document.activeElement;
        if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !dialogRef.current.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.document.removeEventListener('keydown', handleKeyDown);
      window.document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  if (!previewed) return null;

  const formatLabel = previewed.subtitle || (previewed.format ? FORMAT_LABELS[previewed.format] : 'Document');
  const FormatIcon = previewed.format === 'word' ? FileType2 : FileText;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-stretch sm:items-center justify-center sm:p-6 lg:p-10">
      <div aria-hidden="true" className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex flex-col w-full h-full sm:max-w-5xl bg-surface sm:rounded-[32px] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 sm:px-6 py-3 border-b border-border-light">
          <FormatIcon className={cn('w-5 h-5 shrink-0', previewed.format === 'word' ? 'text-primary' : 'text-error')} />
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-bold text-text-primary truncate">
              {previewed.title}
            </h2>
            <p className="text-xs text-text-tertiary">Aperçu · {formatLabel}</p>
          </div>
          <a
            href={previewed.downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onDownload?.(previewed)}
            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-primary px-3 sm:px-4 py-2 text-sm font-bold text-white hover:bg-primary-hover transition-all"
          >
            <Download className="w-4 h-4" />
            Télécharger
          </a>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-bold text-text-primary hover:bg-surface-muted transition-all"
          >
            <X className="w-4 h-4" />
            <span aria-hidden="true" className="hidden sm:inline">
              Fermer
            </span>
          </button>
        </div>

        <div className="relative flex-1 bg-surface-muted">
          <iframe
            key={previewed.previewUrl}
            src={previewed.previewUrl}
            title={`Aperçu : ${previewed.title} (${formatLabel})`}
            allow="fullscreen"
            onLoad={() => setIsFrameLoading(false)}
            className="absolute inset-0 w-full h-full border-0"
          />
          {isFrameLoading ? (
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center gap-3 bg-surface-muted text-sm text-text-secondary">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              Chargement de l'aperçu…
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    window.document.body
  );
}
