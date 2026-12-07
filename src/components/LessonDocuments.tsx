import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileCode2, FileText, FileType2, FolderOpen, GraduationCap, PenLine, UserRound } from 'lucide-react';
import { DOCUMENT_CATEGORY_OPTIONS, type DocumentAudience, type DocumentCategory, type Resource } from '../admin/types';
import { COURSE_PDF_RESOURCE_ID, inferDocumentFromTitle, type DownloadFormat } from '../lib/lessonDocuments';
import { getDrivePreviewUrl } from '../lib/driveFiles';
import { cn } from '../lib/utils';
import { DocumentPreview, type PreviewDocument } from './DocumentPreview';
import { DocumentThumbnail } from './DocumentThumbnail';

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

export type PreviewFormat = NonNullable<PreviewDocument['format']>;

/** PDF et Word s'ouvrent en aperçu quand ce sont des fichiers Google Drive ; LaTeX se télécharge directement. */
function getPreviewUrl(format: DownloadFormat, url?: string) {
  return format === 'latex' ? null : getDrivePreviewUrl(url);
}

/** Miniature de la première page : le PDF de préférence, sinon le Word. */
function LessonDocumentThumbnail({ resource, onOpen }: { resource: Resource; onOpen: (format: PreviewFormat) => void }) {
  const format: PreviewFormat = getDrivePreviewUrl(resource.pdfUrl) ? 'pdf' : 'word';
  return <DocumentThumbnail url={format === 'pdf' ? resource.pdfUrl : resource.wordUrl} onOpen={() => onOpen(format)} />;
}

/**
 * Les exercices s'affichent par série, l'énoncé et son corrigé côte à côte
 * (comme les devoirs) : une catégorie d'énoncés et sa catégorie de corrigés.
 */
const EXERCISE_GROUPS: Array<{ label: string; enonce: DocumentCategory; corrige: DocumentCategory }> = [
  { label: 'Exercices pour un bon départ', enonce: 'exercices-depart', corrige: 'exercices-depart-corriges' },
  { label: 'Exercices', enonce: 'exercices', corrige: 'exercices-corriges' },
  { label: 'Exercices pour aller plus loin', enonce: 'exercices-plus-loin', corrige: 'exercices-plus-loin-corriges' },
];

const PART_SUFFIX = /\s*[–—-]\s*(?:énoncés?|enonces?|corrigés?|corriges?|corrections?)\s*$/i;

/** « Continuité – Série 1 – Énoncés » et « Continuité – Série 1 – Corrigé » → même série. */
function getSeriesStem(title: string) {
  return title.replace(PART_SUFFIX, '').trim();
}

type Entry =
  | { type: 'single'; key: string; resource: Resource; label: string; detail: string }
  | { type: 'pair'; key: string; label: string; detail: string; enonce?: Resource; corrige?: Resource };

function buildExerciseEntries(group: (typeof EXERCISE_GROUPS)[number], resources: Resource[]): Entry[] {
  const series = new Map<string, { stem: string; enonce?: Resource; corrige?: Resource }>();
  for (const resource of resources) {
    const isCorrige = resource.category === group.corrige;
    if (!isCorrige && resource.category !== group.enonce) continue;
    const stem = getSeriesStem(resource.title || '');
    const key = stem.toLowerCase();
    const item = series.get(key) || { stem };
    if (isCorrige) item.corrige ||= resource;
    else item.enonce ||= resource;
    series.set(key, item);
  }

  const list = [...series.values()];
  // Si toutes les séries commencent par le même nom de leçon, on ne garde que « Série 1 », « Série 2 »…
  const prefixes = new Set(list.map((item) => item.stem.split(/\s+[–—]\s+/)[0]));
  const stripPrefix = prefixes.size === 1 && list.every((item) => /\s+[–—]\s+/.test(item.stem));

  return list
    .map((item) => ({
      ...item,
      detail: stripPrefix ? item.stem.split(/\s+[–—]\s+/).slice(1).join(' – ') : item.stem,
    }))
    .sort((left, right) => left.detail.localeCompare(right.detail, 'fr', { numeric: true }))
    .map((item) => ({
      type: 'pair' as const,
      key: `${group.enonce}:${item.stem}`,
      label: group.label,
      detail: list.length > 1 || item.detail ? item.detail : '',
      enonce: item.enonce,
      corrige: item.corrige,
    }));
}

const BUTTON_CLASS =
  'sm:min-w-[88px] px-2.5 sm:px-3 py-2 rounded-xl border border-border bg-surface text-sm font-bold text-text-primary inline-flex items-center justify-center gap-1 sm:gap-1.5 hover:border-primary hover:bg-surface-muted transition-all';
const EMPTY_CLASS =
  'sm:min-w-[88px] px-2.5 sm:px-3 py-2 rounded-xl border border-dashed border-border-light text-sm font-bold text-text-faint inline-flex items-center justify-center gap-1 sm:gap-1.5';

interface FormatButtonsProps {
  resource: Resource;
  label: string;
  onOpen: (resource: Resource, title: string, format: PreviewFormat) => void;
  onDownload?: (resource: Resource, format: DownloadFormat, url: string) => void;
}

export function FormatButtons({ resource, label, onOpen, onDownload }: FormatButtonsProps) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
      {FORMATS.map((format) => {
        const Icon = format.icon;
        const url = resource[format.key];
        const previewFormat = format.format === 'latex' ? null : format.format;
        if (url && previewFormat && getPreviewUrl(previewFormat, url)) {
          return (
            <button
              key={format.key}
              type="button"
              aria-haspopup="dialog"
              aria-label={`${label} : aperçu en ${format.label}`}
              title="Aperçu avant téléchargement"
              onClick={() => onOpen(resource, label, previewFormat)}
              className={BUTTON_CLASS}
            >
              <Icon className={cn('w-4 h-4', format.className)} />
              {format.label}
            </button>
          );
        }
        return url ? (
          <a
            key={format.key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} : télécharger en ${format.label}`}
            onClick={() => onDownload?.(resource, format.format, url)}
            onAuxClick={(event) => {
              if (event.button === 1) onDownload?.(resource, format.format, url);
            }}
            className={BUTTON_CLASS}
          >
            <Icon className={cn('w-4 h-4', format.className)} />
            {format.label}
          </a>
        ) : (
          <span key={format.key} aria-hidden="true" className={EMPTY_CLASS}>
            <Icon className="w-4 h-4" />
            {format.label}
          </span>
        );
      })}
    </div>
  );
}

interface LessonDocumentsProps {
  resources: Resource[];
  /** Appelé à chaque téléchargement : lien direct, ou bouton « Télécharger » de l'aperçu (statistiques). */
  onDownload?: (resource: Resource, format: DownloadFormat, url: string) => void;
  /** Appelé à chaque ouverture de l'aperçu d'un PDF ou d'un Word (statistiques). */
  onPreview?: (resource: Resource, format: PreviewFormat, url: string) => void;
}

/**
 * Tableau « Documents de la leçon » : une ligne par type de document
 * (cours, résumé, exercices…), trois formats (PDF, Word, LaTeX) et une
 * bascule Élève / Professeur quand les deux versions existent.
 * Les documents communs (version « tous ») sont en bleu, avec le badge « Élève + Professeur ».
 */
export function LessonDocuments({ resources, onDownload, onPreview }: LessonDocumentsProps) {
  const availableVersions = useMemo(
    () => VERSIONS.filter((version) => resources.some((resource) => resource.audience === version.value)),
    [resources]
  );
  const [version, setVersion] = useState<Version>(availableVersions[0]?.value || 'eleve');
  const showToggle = availableVersions.length > 1;

  const entries = useMemo(() => {
    const visible = resources.filter((resource) => matchesVersion(resource, version));
    const handled = new Set<DocumentCategory>();
    const list: Entry[] = [];

    for (const category of DOCUMENT_CATEGORY_OPTIONS) {
      if (handled.has(category.value)) continue;
      const group = EXERCISE_GROUPS.find((item) => item.enonce === category.value || item.corrige === category.value);
      if (group) {
        handled.add(group.enonce);
        handled.add(group.corrige);
        list.push(...buildExerciseEntries(group, visible));
        continue;
      }

      const items = visible.filter((resource) => resource.category === category.value);
      for (const resource of items) {
        let detail = items.length > 1 || category.value === 'autre' ? resource.title : '';
        if (resource.id === COURSE_PDF_RESOURCE_ID) {
          const { audience } = inferDocumentFromTitle(resource.title);
          detail = audience === 'eleve' || audience === 'professeur' ? VERSION_DETAILS[audience] : '';
        }
        list.push({ type: 'single', key: resource.id, resource, label: category.label, detail });
      }
    }
    return list;
  }, [resources, version]);
  const entryResources = (entry: Entry) =>
    entry.type === 'single' ? [entry.resource] : [entry.enonce, entry.corrige].filter((item): item is Resource => Boolean(item));
  const hasCommonRows = entries.some((entry) => entryResources(entry).some(isCommon));
  const [preview, setPreview] = useState<{ document: PreviewDocument; resource: Resource } | null>(null);

  const openPreview = (resource: Resource, title: string, format: PreviewFormat) => {
    const url = format === 'pdf' ? resource.pdfUrl : resource.wordUrl;
    const previewUrl = getPreviewUrl(format, url);
    if (!url || !previewUrl) return;
    setPreview({ resource, document: { title, format, previewUrl, downloadUrl: url } });
    onPreview?.(resource, format, url);
  };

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

      {entries.length > 0 ? (
        <ul className="divide-y divide-border-light">
          {entries.map((entry) => {
            const common = entryResources(entry).some(isCommon);
            const fullLabel = `${entry.label}${entry.detail ? ` – ${entry.detail}` : ''}`;
            const thumbnailResource = entry.type === 'single' ? entry.resource : entry.enonce || entry.corrige;
            return (
              <li
                key={entry.key}
                data-common={common ? 'true' : undefined}
                aria-label={entry.type === 'pair' ? fullLabel : undefined}
                className={cn(
                  'px-6 md:px-8 py-4 flex flex-col sm:flex-row justify-between gap-3 border-l-4',
                  entry.type === 'single' ? 'sm:items-center' : 'sm:items-start',
                  common ? 'bg-info-soft border-l-info' : 'border-l-transparent'
                )}
              >
                <div className="flex items-center gap-4 min-w-0">
                  {thumbnailResource ? (
                    <LessonDocumentThumbnail
                      resource={thumbnailResource}
                      onOpen={(format) =>
                        openPreview(
                          thumbnailResource,
                          entry.type === 'pair' ? `${fullLabel} – ${thumbnailResource === entry.enonce ? 'Énoncé' : 'Corrigé'}` : fullLabel,
                          format
                        )
                      }
                    />
                  ) : null}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-text-primary">{entry.label}</span>
                      {common ? (
                        <span className="inline-flex items-center rounded-full border border-info/30 bg-surface px-2 py-0.5 text-[11px] font-bold text-info">
                          Élève + Professeur
                        </span>
                      ) : null}
                    </div>
                    {entry.detail ? <div className="text-xs text-text-tertiary mt-0.5 truncate">{entry.detail}</div> : null}
                  </div>
                </div>
                {entry.type === 'single' ? (
                  <FormatButtons resource={entry.resource} label={fullLabel} onOpen={openPreview} onDownload={onDownload} />
                ) : (
                  <div className="space-y-2 shrink-0">
                    {([
                      { part: 'Énoncé', resource: entry.enonce, icon: PenLine, className: 'text-text-primary' },
                      { part: 'Corrigé', resource: entry.corrige, icon: CheckCircle2, className: 'text-success' },
                    ] as const).map(({ part, resource, icon: PartIcon, className }) => (
                      <div key={part} className="flex flex-col sm:flex-row sm:items-center justify-end gap-2">
                        <span className={cn('inline-flex items-center gap-1.5 text-sm font-bold sm:w-24', className)}>
                          <PartIcon className="w-4 h-4" />
                          {part}
                        </span>
                        {resource ? (
                          <FormatButtons
                            resource={resource}
                            label={`${fullLabel} – ${part}`}
                            onOpen={openPreview}
                            onDownload={onDownload}
                          />
                        ) : (
                          <span className="text-xs text-text-tertiary italic sm:w-[280px]">Bientôt disponible</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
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

      <DocumentPreview
        document={preview?.document || null}
        onClose={() => setPreview(null)}
        onDownload={(document) => {
          if (preview) onDownload?.(preview.resource, document.format, document.downloadUrl);
        }}
      />
    </section>
  );
}
