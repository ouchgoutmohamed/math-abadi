import React from 'react';
import { FileCode2, FileText, FileType2, Plus, Trash2 } from 'lucide-react';
import {
  DEVOIR_KIND_OPTIONS,
  DEVOIR_PART_OPTIONS,
  type DevoirDocument,
  type DevoirKind,
  type DevoirPart,
} from '../types';
import { normalizeExternalFileUrl } from '../lib/utils';

const FIELD =
  'w-full px-3 py-2.5 bg-surface border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary';

const URL_FIELDS = [
  { key: 'pdfUrl', label: 'PDF', icon: FileText, className: 'text-error' },
  { key: 'wordUrl', label: 'Word', icon: FileType2, className: 'text-primary' },
  { key: 'latexUrl', label: 'LaTeX', icon: FileCode2, className: 'text-success' },
] as const;

type UrlKey = (typeof URL_FIELDS)[number]['key'];

export function emptyDevoirDocument(kind: DevoirKind, version: number, part: DevoirPart): DevoirDocument {
  return { kind, version, part, label: '', pdfUrl: '', wordUrl: '', latexUrl: '' };
}

interface DevoirDocumentsEditorProps {
  documents: DevoirDocument[];
  onChange: (documents: DevoirDocument[]) => void;
}

/**
 * Éditeur « Documents du devoir » : une ligne par document (devoir maison, devoir surveillé
 * version 1, version 2…, énoncé ou corrigé) avec ses liens PDF, Word et LaTeX.
 */
export function DevoirDocumentsEditor({ documents, onChange }: DevoirDocumentsEditorProps) {
  const update = (index: number, patch: Partial<DevoirDocument>) =>
    onChange(documents.map((document, position) => (position === index ? { ...document, ...patch } : document)));

  const remove = (index: number) => onChange(documents.filter((_, position) => position !== index));

  /** Ajoute la version suivante du dernier type utilisé, avec son énoncé et son corrigé. */
  const addVersion = () => {
    const kind: DevoirKind = documents.length ? documents[documents.length - 1].kind : 'surveille';
    const label = documents.length ? documents[documents.length - 1].label || '' : '';
    const version = Math.max(0, ...documents.filter((document) => document.kind === kind).map((document) => document.version)) + 1;
    onChange([
      ...documents,
      { ...emptyDevoirDocument(kind, version, 'enonce'), label },
      { ...emptyDevoirDocument(kind, version, 'corrige'), label },
    ]);
  };

  const addDocument = () => onChange([...documents, emptyDevoirDocument('maison', 1, 'enonce')]);

  return (
    <section aria-labelledby="devoir-documents-title" className="space-y-4">
      <div>
        <h2 id="devoir-documents-title" className="text-sm font-bold text-text-primary">
          Documents du devoir
        </h2>
        <p className="text-xs text-text-secondary mt-1">
          Une ligne par document : devoir maison, devoir surveillé version 1, version 2…, son énoncé et son corrigé.
          Collez les liens Google Drive en PDF, Word et LaTeX (laissez vide un format absent).
        </p>
      </div>

      {documents.length === 0 ? (
        <p className="text-sm text-text-tertiary italic">Aucun document pour l'instant.</p>
      ) : (
        <ol className="space-y-3">
          {documents.map((document, index) => {
            const rowLabel = `Document ${index + 1}`;
            return (
              <li
                key={index}
                aria-label={rowLabel}
                className={`rounded-2xl border p-4 space-y-3 ${
                  document.part === 'corrige' ? 'border-success/30 bg-success-soft/40' : 'border-border-light bg-surface-muted'
                }`}
              >
                <div className="grid grid-cols-2 md:grid-cols-[1.4fr_0.6fr_1fr_1.4fr_auto] gap-3 items-end">
                  <label className="space-y-1 text-xs font-bold text-text-secondary">
                    Type
                    <select
                      aria-label={`${rowLabel} : type`}
                      value={document.kind}
                      onChange={(event) => update(index, { kind: event.target.value as DevoirKind })}
                      className={FIELD}
                    >
                      {DEVOIR_KIND_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1 text-xs font-bold text-text-secondary">
                    Version
                    <input
                      aria-label={`${rowLabel} : version`}
                      type="number"
                      min={1}
                      value={document.version}
                      onChange={(event) => update(index, { version: Math.max(1, Number(event.target.value) || 1) })}
                      className={FIELD}
                    />
                  </label>
                  <label className="space-y-1 text-xs font-bold text-text-secondary">
                    Partie
                    <select
                      aria-label={`${rowLabel} : partie`}
                      value={document.part}
                      onChange={(event) => update(index, { part: event.target.value as DevoirPart })}
                      className={FIELD}
                    >
                      {DEVOIR_PART_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {document.kind === 'autre' ? (
                    <label className="space-y-1 text-xs font-bold text-text-secondary">
                      Nom affiché
                      <input
                        aria-label={`${rowLabel} : nom affiché`}
                        type="text"
                        value={document.label || ''}
                        placeholder="Devoir de synthèse, Bonus…"
                        onChange={(event) => update(index, { label: event.target.value })}
                        className={FIELD}
                      />
                    </label>
                  ) : (
                    <div className="hidden md:block" />
                  )}
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    aria-label={`Supprimer le document ${index + 1}`}
                    className="justify-self-end p-2.5 rounded-xl text-text-tertiary hover:text-error hover:bg-error-soft transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {URL_FIELDS.map((field) => {
                    const Icon = field.icon;
                    const key: UrlKey = field.key;
                    return (
                      <label key={key} className="space-y-1 text-xs font-bold text-text-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          <Icon className={`w-3.5 h-3.5 ${field.className}`} /> {field.label}
                        </span>
                        <input
                          aria-label={`${rowLabel} : lien ${field.label}`}
                          type="url"
                          value={document[key] || ''}
                          placeholder="Lien Google Drive"
                          onChange={(event) => update(index, { [key]: event.target.value })}
                          onBlur={(event) => {
                            const normalized = normalizeExternalFileUrl(event.target.value);
                            if (normalized !== (document[key] || '')) update(index, { [key]: normalized });
                          }}
                          className={FIELD}
                        />
                      </label>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={addVersion}
          className="px-4 py-2 rounded-xl bg-primary-soft text-primary text-sm font-bold inline-flex items-center gap-2 hover:bg-primary hover:text-white transition-all"
        >
          <Plus className="w-4 h-4" /> Ajouter une version (énoncé + corrigé)
        </button>
        <button
          type="button"
          onClick={addDocument}
          className="px-4 py-2 rounded-xl border border-border text-sm font-bold text-text-primary inline-flex items-center gap-2 hover:bg-surface-muted transition-all"
        >
          <Plus className="w-4 h-4" /> Ajouter un document
        </button>
      </div>
    </section>
  );
}
