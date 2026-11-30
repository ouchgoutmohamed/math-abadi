import React, { useMemo, useState } from 'react';
import { FileCode2, FileText, FileType2, FolderOpen, GraduationCap, UserRound } from 'lucide-react';
import { DOCUMENT_CATEGORY_OPTIONS, type DocumentAudience, type Resource } from '../admin/types';
import { COURSE_PDF_RESOURCE_ID, inferDocumentFromTitle, type DownloadFormat } from '../lib/lessonDocuments';
import { cn } from '../lib/utils';

type Version = Exclude<DocumentAudience, 'tous'>;

const FORMATS = [
  { key: 'pdfUrl', format: 'pdf', label: 'PDF', icon: FileText, className: 'text-error' },
  { key: 'wordUrl', format: 'word', label: 'Word', icon: FileType2, className: 'text-primary' },
  { key: 'latexUrl', format: 'latex', label: 'LaTeX', icon: FileCode2, className: 'text-success' },
] as const;

const VERSIONS: Array<{ value: Version; label: string; icon: typeof UserRound }> = [
  { value: 'eleve', label: 'Élève', icon: UserRound },
  { value: 'professeur', label: 'Professeur', icon: GraduationCap },
];

const VERSION_DETAILS: Record<Version, string> = {
  eleve: 'Version élève',
  professeur: 'Version professeur',
};

function matchesVersion(resource: Resource, version: Version) {
  return !resource.audience || resource.audience === 'tous' || resource.audience === version;
}

function isCommon(resource: Resource) {
  return resource.audience === 'tous';
}

interface LessonDocumentsProps {
  resources: Resource[];
  /** Appelé à chaque clic sur un bouton PDF, Word ou LaTeX (statistiques). */
  onDownload?: (resource: Resource, format: DownloadFormat, url: string) => void;
}

/**
 * Tableau « Documents de la leçon » : une ligne par type de document
 * (cours, résumé, exercices…), trois formats (PDF, Word, LaTeX) et une
 * bascule Élève / Professeur quand les deux versions existent.
 * Les documents communs (version « tous ») sont en bleu, avec le badge « Élève + Professeur ».
 */
export function LessonDocuments({ resources, onDownload }: LessonDocumentsProps) {
  const availableVersions = useMemo(
    () => VERSIONS.filter((version) => resources.some((resource) => resource.audience === version.value)),
    [resources]
  );
  const [version, setVersion] = useState<Version>(availableVersions[0]?.value || 'eleve');
  const showToggle = availableVersions.length > 1;

  const rows = useMemo(
    () =>
      DOCUMENT_CATEGORY_OPTIONS.flatMap((category) => {
        const items = resources.filter(
          (resource) => resource.category === category.value && matchesVersion(resource, version)
        );
        return items.map((resource) => {
          let detail = items.length > 1 || category.value === 'autre' ? resource.title : '';
          if (resource.id === COURSE_PDF_RESOURCE_ID) {
            const { audience } = inferDocumentFromTitle(resource.title);
            detail = audience === 'eleve' || audience === 'professeur' ? VERSION_DETAILS[audience] : '';
          }
          return { resource, label: category.label, detail };
        });
      }),
    [resources, version]
  );
  const hasCommonRows = rows.some(({ resource }) => isCommon(resource));

  return (
    <section
      aria-labelledby="lesson-documents-title"
      className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden"
    >
      <div className="p-6 md:p-8 border-b border-border-light flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <h2 id="lesson-documents-title" className="text-2xl font-bold text-text-primary">
          Documents de la leçon
        </h2>
        {showToggle || hasCommonRows || availableVersions.length === 1 ? (
          <div className="flex flex-col items-start sm:items-end gap-2">
            {showToggle ? (
              <div role="group" aria-label="Version des documents" className="inline-flex p-1 bg-surface-strong rounded-2xl">
                {VERSIONS.map((item) => {
                  const Icon = item.icon;
                  const isActive = version === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setVersion(item.value)}
                      className={cn(
                        'px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 transition-all',
                        isActive ? 'bg-primary text-white shadow-sm' : 'text-text-secondary hover:text-primary'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ) : availableVersions.length === 1 ? (
              <span className="text-xs font-bold uppercase tracking-widest text-text-tertiary">
                Version {availableVersions[0].label.toLowerCase()}
              </span>
            ) : null}
            {hasCommonRows ? (
              <p className="flex items-center gap-2 text-xs text-text-secondary">
                <span aria-hidden="true" className="inline-block w-4 h-3 rounded-sm bg-info-soft border-l-4 border-l-info" />
                En bleu : documents communs aux élèves et aux professeurs
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {rows.length > 0 ? (
        <ul className="divide-y divide-border-light">
          {rows.map(({ resource, label, detail }) => {
            const common = isCommon(resource);
            return (
              <li
                key={resource.id}
                data-common={common ? 'true' : undefined}
                className={cn(
                  'px-6 md:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-l-4',
                  common ? 'bg-info-soft border-l-info' : 'border-l-transparent'
                )}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-text-primary">{label}</span>
                    {common ? (
                      <span className="inline-flex items-center rounded-full border border-info/30 bg-surface px-2 py-0.5 text-[11px] font-bold text-info">
                        Élève + Professeur
                      </span>
                    ) : null}
                  </div>
                  {detail ? <div className="text-xs text-text-tertiary mt-0.5 truncate">{detail}</div> : null}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {FORMATS.map((format) => {
                    const Icon = format.icon;
                    const url = resource[format.key];
                    return url ? (
                      <a
                        key={format.key}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${label}${detail ? ` – ${detail}` : ''} : télécharger en ${format.label}`}
                        onClick={() => onDownload?.(resource, format.format, url)}
                        onAuxClick={(event) => {
                          if (event.button === 1) onDownload?.(resource, format.format, url);
                        }}
                        className="min-w-[88px] px-3 py-2 rounded-xl border border-border bg-surface text-sm font-bold text-text-primary inline-flex items-center justify-center gap-1.5 hover:border-primary hover:bg-surface-muted transition-all"
                      >
                        <Icon className={cn('w-4 h-4', format.className)} />
                        {format.label}
                      </a>
                    ) : (
                      <span
                        key={format.key}
                        aria-hidden="true"
                        className="min-w-[88px] px-3 py-2 rounded-xl border border-dashed border-border-light text-sm font-bold text-text-faint inline-flex items-center justify-center gap-1.5"
                      >
                        <Icon className="w-4 h-4" />
                        {format.label}
                      </span>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-6 md:px-8 py-8 text-sm text-text-secondary flex items-center gap-3">
          <FolderOpen className="w-5 h-5 text-text-tertiary shrink-0" />
          {resources.length > 0
            ? 'Aucun document pour cette version.'
            : 'Les documents de cette leçon seront bientôt disponibles.'}
        </p>
      )}
    </section>
  );
}
