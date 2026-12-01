import React from 'react';
import { CheckCircle2, FileCode2, FileText, FileType2, FolderOpen, PenLine } from 'lucide-react';
import type { DevoirDocument, DevoirPart } from '../admin/types';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { groupDevoirVariants, type DevoirVariant } from '../lib/devoirDocuments';
import { cn } from '../lib/utils';
import { DocumentLink } from './DocumentLink';
import type { PreviewDocument } from './DocumentPreview';
import { DocumentThumbnail } from './DocumentThumbnail';

const FORMATS = [
  { key: 'pdfUrl', format: 'pdf', label: 'PDF', icon: FileText, className: 'text-error' },
  { key: 'wordUrl', format: 'word', label: 'Word', icon: FileType2, className: 'text-primary' },
  { key: 'latexUrl', format: 'latex', label: 'LaTeX', icon: FileCode2, className: 'text-success' },
] as const;

const PARTS: Array<{ part: DevoirPart; label: string; icon: typeof PenLine; className: string }> = [
  { part: 'enonce', label: 'Énoncé', icon: PenLine, className: 'text-text-primary' },
  { part: 'corrige', label: 'Corrigé', icon: CheckCircle2, className: 'text-success' },
];

const BUTTON =
  'sm:min-w-[80px] px-2.5 sm:px-3 py-2 rounded-xl border border-border bg-surface text-sm font-bold text-text-primary inline-flex items-center justify-center gap-1 sm:gap-1.5 hover:border-primary hover:bg-surface-muted transition-all';
const EMPTY =
  'sm:min-w-[80px] px-2.5 sm:px-3 py-2 rounded-xl border border-dashed border-border-light text-sm font-bold text-text-faint inline-flex items-center justify-center gap-1 sm:gap-1.5';

interface DevoirDocumentsProps {
  documents: DevoirDocument[];
  onOpen: (document: PreviewDocument) => void;
}

/** Miniature de la première page de l'énoncé (sinon du corrigé). */
function VariantThumbnail({ variant, onOpen }: { variant: DevoirVariant; onOpen: DevoirDocumentsProps['onOpen'] }) {
  const candidates = [variant.enonce, variant.corrige].flatMap((document, index) =>
    document
      ? [
          { url: document.pdfUrl, format: 'pdf' as const, part: index === 0 ? 'Énoncé' : 'Corrigé' },
          { url: document.wordUrl, format: 'word' as const, part: index === 0 ? 'Énoncé' : 'Corrigé' },
        ]
      : []
  );
  const source = candidates.find((candidate) => getDrivePreviewUrl(candidate.url));
  if (!source?.url) return <DocumentThumbnail />;

  return (
    <DocumentThumbnail
      url={source.url}
      onOpen={() =>
        onOpen({
          title: `${variant.label} – ${source.part}`,
          format: source.format,
          previewUrl: getDrivePreviewUrl(source.url) as string,
          downloadUrl: source.url as string,
        })
      }
    />
  );
}

/**
 * « Documents du devoir », comme « Documents de la leçon » : une ligne par version
 * (devoir maison, devoir surveillé version 1, version 2…), avec l'énoncé et le corrigé
 * en PDF, Word et LaTeX. PDF et Word s'ouvrent en aperçu ; LaTeX se télécharge.
 */
export function DevoirDocuments({ documents, onOpen }: DevoirDocumentsProps) {
  const variants = groupDevoirVariants(documents);

  return (
    <section aria-labelledby="devoir-documents-title" className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden">
      <div className="p-6 md:p-8 border-b border-border-light flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <h2 id="devoir-documents-title" className="text-2xl font-bold text-text-primary">
          Documents du devoir
        </h2>
        {variants.length > 0 ? (
          <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary">
            {variants.length} version{variants.length > 1 ? 's' : ''} · énoncé et corrigé
          </p>
        ) : null}
      </div>

      {variants.length > 0 ? (
        <ul className="divide-y divide-border-light">
          {variants.map((variant) => (
            <li key={variant.key} aria-label={variant.label} className="px-4 sm:px-6 md:px-8 py-5 flex items-start gap-3 sm:gap-4">
              <VariantThumbnail variant={variant} onOpen={onOpen} />
              <div className="flex-1 min-w-0 space-y-3">
                <h3 className="font-bold text-text-primary">{variant.label}</h3>
                {PARTS.map((part) => {
                  const document = variant[part.part];
                  const PartIcon = part.icon;
                  const title = `${variant.label} – ${part.label}`;
                  return (
                    <div key={part.part} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className={cn('inline-flex items-center gap-2 text-sm font-bold', part.className)}>
                        <PartIcon className="w-4 h-4" />
                        {part.label}
                      </span>
                      {document ? (
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          {FORMATS.map((format) => {
                            const Icon = format.icon;
                            const url = document[format.key];
                            if (!url) {
                              return (
                                <span key={format.key} aria-hidden="true" className={EMPTY}>
                                  <Icon className="w-4 h-4" />
                                  {format.label}
                                </span>
                              );
                            }
                            const content = (
                              <>
                                <Icon className={cn('w-4 h-4', format.className)} />
                                {format.label}
                              </>
                            );
                            // LaTeX : toujours en téléchargement direct.
                            if (format.format === 'latex') {
                              return (
                                <a
                                  key={format.key}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`${title} : télécharger en ${format.label}`}
                                  className={BUTTON}
                                >
                                  {content}
                                </a>
                              );
                            }
                            return (
                              <DocumentLink
                                key={format.key}
                                url={url}
                                title={title}
                                format={format.format}
                                onOpen={onOpen}
                                previewLabel={`${title} : aperçu en ${format.label}`}
                                downloadLabel={`${title} : télécharger en ${format.label}`}
                                className={BUTTON}
                              >
                                {content}
                              </DocumentLink>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-xs text-text-tertiary italic">Bientôt disponible</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-6 md:px-8 py-8 text-sm text-text-secondary flex items-center gap-3">
          <FolderOpen className="w-5 h-5 text-text-tertiary shrink-0" />
          Les documents de ce devoir seront bientôt disponibles.
        </p>
      )}
    </section>
  );
}
