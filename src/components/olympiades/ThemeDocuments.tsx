import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, FolderOpen, GraduationCap, UserRound } from 'lucide-react';
import type { DocumentAudience, Resource } from '../../admin/types';
import {
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_DOCUMENT_TYPE_ORDER,
  OLYMPIAD_FILE_VARIANTS,
  OLYMPIAD_FILE_VARIANT_ORDER,
  isOlympiadSeriesType,
  type OlympiadDocumentType,
  type OlympiadSeriesType,
} from '../../data/olympiadConfig';
import { getDrivePreviewUrl } from '../../lib/driveFiles';
import type { DownloadFormat } from '../../lib/lessonDocuments';
import { cn } from '../../lib/utils';
import { DocumentPreview, type PreviewDocument } from '../DocumentPreview';
import { FormatButtons, type PreviewFormat } from '../LessonDocuments';
import { DocumentTypeIcon } from './OlympiadBadges';

type Version = Exclude<DocumentAudience, 'tous'>;

/** Document visible dans la version choisie : le corrigé professeur et le guide de séance restent côté professeur. */
function isVisible(resource: Resource, version: Version) {
  const teacherOnly = resource.audience === 'professeur' || resource.fileVariant === 'corrige-prof' || resource.seriesType === 'guide-seance';
  if (teacherOnly) return version === 'professeur';
  return !resource.audience || resource.audience === 'tous' || resource.audience === version;
}

const isCommon = (resource: Resource) => resource.audience === 'tous';

function variantRank(resource: Resource) {
  const index = OLYMPIAD_FILE_VARIANT_ORDER.indexOf(resource.fileVariant as never);
  return index === -1 ? OLYMPIAD_FILE_VARIANT_ORDER.length : index;
}

function rowLabel(resource: Resource, siblings: Resource[]) {
  if (resource.fileVariant) return OLYMPIAD_FILE_VARIANTS[resource.fileVariant];
  // Un seul document sans variante (fiche méthode) : le titre du bloc suffit.
  return siblings.length > 1 ? resource.title : '';
}

interface ThemeDocumentsProps {
  resources: Resource[];
  /** Nombre d'exercices publiés par type, pour « Faire en ligne ». */
  exerciseCounts: Partial<Record<OlympiadSeriesType, number>>;
  getSeriesLink: (type: OlympiadSeriesType) => string;
  teacherNotes?: string;
  onDownload?: (resource: Resource, format: DownloadFormat, url: string) => void;
  onPreview?: (resource: Resource, format: PreviewFormat, url: string) => void;
}

/**
 * « Documents du thème » : un bloc par type (fiche méthode, bon départ, ardoise…), dans l'ordre de
 * progression, avec les 4 fichiers de chaque série en PDF, Word, LaTeX, la bascule Élève / Professeur
 * et le lien « Faire en ligne » vers les exercices en 3 couches.
 */
export function ThemeDocuments({ resources, exerciseCounts, getSeriesLink, teacherNotes, onDownload, onPreview }: ThemeDocumentsProps) {
  const [version, setVersion] = useState<Version>('eleve');
  const [preview, setPreview] = useState<{ document: PreviewDocument; resource: Resource } | null>(null);

  const groups = useMemo(() => {
    const visible = resources.filter((resource) => isVisible(resource, version));
    return OLYMPIAD_DOCUMENT_TYPE_ORDER.map((type) => {
      const items = visible
        .filter((resource) => (resource.seriesType || 'fiche-methode') === type)
        .sort((left, right) => variantRank(left) - variantRank(right) || left.title.localeCompare(right.title, 'fr'));
      const online = isOlympiadSeriesType(type) ? exerciseCounts[type] || 0 : 0;
      return { type, items, online };
    }).filter((group) => group.items.length > 0 || group.online > 0);
  }, [resources, version, exerciseCounts]);

  const hasCommon = groups.some((group) => group.items.some(isCommon));
  const showNotes = version === 'professeur' && Boolean(teacherNotes?.trim());

  const openPreview = (resource: Resource, title: string, format: PreviewFormat) => {
    const url = format === 'pdf' ? resource.pdfUrl : resource.wordUrl;
    const previewUrl = getDrivePreviewUrl(url);
    if (!url || !previewUrl) return;
    setPreview({ resource, document: { title, format, previewUrl, downloadUrl: url } });
    onPreview?.(resource, format, url);
  };

  return (
    <section aria-labelledby="theme-documents-title" className="bg-surface rounded-[40px] border border-border shadow-sm overflow-hidden">
      <div className="p-6 md:p-8 border-b border-border-light flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <h2 id="theme-documents-title" className="text-2xl font-bold text-text-primary">
          Documents du thème
        </h2>
        <div className="flex flex-col items-start sm:items-end gap-2">
          <div role="group" aria-label="Version des documents" className="inline-flex p-1 bg-surface-strong rounded-2xl">
            {([
              { value: 'eleve', label: 'Élève', icon: UserRound },
              { value: 'professeur', label: 'Professeur', icon: GraduationCap },
            ] as const).map((item) => {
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
          {hasCommon ? (
            <p className="flex items-center gap-2 text-xs text-text-secondary">
              <span aria-hidden="true" className="inline-block w-4 h-3 rounded-sm bg-info-soft border-l-4 border-l-info" />
              En bleu : documents communs aux élèves et aux professeurs
            </p>
          ) : null}
        </div>
      </div>

      {showNotes ? (
        <div className="px-6 md:px-8 py-5 border-b border-border-light bg-surface-muted">
          <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary mb-2">Conseils pour animer la séance</p>
          <p className="text-sm text-text-primary whitespace-pre-line">{teacherNotes}</p>
        </div>
      ) : null}

      {groups.length > 0 ? (
        <ul className="divide-y divide-border-light">
          {groups.map(({ type, items, online }) => (
            <DocumentGroup
              key={type}
              type={type}
              items={items}
              online={online}
              seriesLink={isOlympiadSeriesType(type) && online > 0 ? getSeriesLink(type) : ''}
              onOpen={openPreview}
              onDownload={onDownload}
            />
          ))}
        </ul>
      ) : (
        <p className="px-6 md:px-8 py-8 text-sm text-text-secondary flex items-center gap-3">
          <FolderOpen className="w-5 h-5 text-text-tertiary shrink-0" />
          {resources.length > 0 ? 'Aucun document pour cette version.' : 'Les documents de ce thème seront bientôt disponibles.'}
        </p>
      )}

      <DocumentPreview
        document={preview?.document || null}
        onClose={() => setPreview(null)}
        onDownload={(document) => {
          if (preview && document.format) onDownload?.(preview.resource, document.format, document.downloadUrl);
        }}
      />
    </section>
  );
}

function DocumentGroup({
  type,
  items,
  online,
  seriesLink,
  onOpen,
  onDownload,
}: {
  type: OlympiadDocumentType;
  items: Resource[];
  online: number;
  seriesLink: string;
  onOpen: (resource: Resource, title: string, format: PreviewFormat) => void;
  onDownload?: (resource: Resource, format: DownloadFormat, url: string) => void;
}) {
  const info = OLYMPIAD_DOCUMENT_TYPES[type];
  // La fiche méthode est ouverte d'emblée ; les séries s'ouvrent au toucher (téléphone).
  const [open, setOpen] = useState(type === 'fiche-methode');
  const panelId = `theme-doc-${type}`;
  const common = items.length > 0 && items.every(isCommon);

  return (
    <li className={cn('border-l-4', common ? 'bg-info-soft border-l-info' : 'border-l-transparent')} data-common={common ? 'true' : undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="w-full px-6 md:px-8 py-4 flex items-center gap-4 text-left hover:bg-surface-muted/60 transition-colors"
      >
        <DocumentTypeIcon type={type} className="w-10 h-10 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-text-primary">
            {info.label}
            {online > 0 ? <span className="font-normal text-text-secondary"> ({online})</span> : null}
          </span>
          <span className="block text-xs text-text-tertiary">{info.description}</span>
        </span>
        <ChevronDown className={cn('w-5 h-5 text-text-tertiary transition-transform shrink-0', open && 'rotate-180')} />
      </button>
      {open ? (
        <div id={panelId} className="px-6 md:px-8 pb-5 space-y-3">
          {items.map((resource) => {
            const label = rowLabel(resource, items);
            return (
              <div
                key={resource.id}
                data-common={isCommon(resource) ? 'true' : undefined}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                {label ? <span className="text-sm font-bold text-text-primary">{label}</span> : <span />}
                <FormatButtons resource={resource} label={label ? `${info.label} – ${label}` : info.label} onOpen={onOpen} onDownload={onDownload} />
              </div>
            );
          })}
          {seriesLink ? (
            <Link
              to={seriesLink}
              className="mt-1 w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-primary text-white rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-primary-hover transition-all"
            >
              Faire en ligne ({online} {type === 'ardoise' ? 'question' : 'exercice'}
              {online > 1 ? 's' : ''})
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
