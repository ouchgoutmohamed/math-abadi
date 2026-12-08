import React from 'react';
import { FileCode2, FileText, FileType2 } from 'lucide-react';
import { EXAM_PART_OPTIONS, type ExamDocument, type ExamPart } from '../types';
import { normalizeExternalFileUrl } from '../lib/utils';

export type ExamLinks = Record<ExamPart, { pdfUrl: string; wordUrl: string; latexUrl: string }>;

const FORMATS = [
  { key: 'pdfUrl', label: 'PDF', icon: FileText, className: 'text-error' },
  { key: 'wordUrl', label: 'Word', icon: FileType2, className: 'text-primary' },
  { key: 'latexUrl', label: 'LaTeX', icon: FileCode2, className: 'text-success' },
] as const;

const FIELD =
  'w-full px-3 py-2.5 bg-surface border border-border-light rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary';

export function emptyExamLinks(): ExamLinks {
  return {
    enonce: { pdfUrl: '', wordUrl: '', latexUrl: '' },
    indications: { pdfUrl: '', wordUrl: '', latexUrl: '' },
    corrige: { pdfUrl: '', wordUrl: '', latexUrl: '' },
  };
}

export function examLinksFromDocuments(documents: ExamDocument[]): ExamLinks {
  const links = emptyExamLinks();
  for (const document of documents) {
    links[document.part] = {
      pdfUrl: document.pdfUrl || '',
      wordUrl: document.wordUrl || '',
      latexUrl: document.latexUrl || '',
    };
  }
  return links;
}

/** Liens nettoyés, une ligne par partie renseignée. */
export function examDocumentsFromLinks(links: ExamLinks): ExamDocument[] {
  return EXAM_PART_OPTIONS.map((option) => ({
    part: option.value,
    pdfUrl: normalizeExternalFileUrl(links[option.value].pdfUrl || ''),
    wordUrl: normalizeExternalFileUrl(links[option.value].wordUrl || ''),
    latexUrl: normalizeExternalFileUrl(links[option.value].latexUrl || ''),
  })).filter((document) => document.pdfUrl || document.wordUrl || document.latexUrl);
}

interface ExamDocumentsEditorProps {
  links: ExamLinks;
  onChange: (links: ExamLinks) => void;
}

/** Documents de l'examen : Énoncé, Indications et Correction, chacun en PDF, Word et LaTeX. */
export function ExamDocumentsEditor({ links, onChange }: ExamDocumentsEditorProps) {
  const update = (part: ExamPart, key: (typeof FORMATS)[number]['key'], value: string) =>
    onChange({ ...links, [part]: { ...links[part], [key]: value } });

  return (
    <section aria-labelledby="exam-documents-title" className="space-y-4">
      <div>
        <h2 id="exam-documents-title" className="text-sm font-bold text-text-primary">
          Documents de l'examen
        </h2>
        <p className="text-xs text-text-secondary mt-1">
          Collez les liens Google Drive de l'énoncé, des indications et de la correction, en PDF, Word et LaTeX. Laissez vide un
          format ou une partie absente.
        </p>
      </div>
      <div className="space-y-3">
        {EXAM_PART_OPTIONS.map((option) => (
          <fieldset key={option.value} className="rounded-2xl border border-border-light bg-surface-muted p-4 space-y-3">
            <legend className="px-1 text-sm font-bold text-text-primary">{option.label}</legend>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {FORMATS.map((format) => {
                const Icon = format.icon;
                return (
                  <label key={format.key} className="space-y-1 text-xs font-bold text-text-secondary">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon className={`w-3.5 h-3.5 ${format.className}`} /> {format.label}
                    </span>
                    <input
                      aria-label={`${option.label} : lien ${format.label}`}
                      type="url"
                      value={links[option.value][format.key]}
                      placeholder="Lien Google Drive"
                      onChange={(event) => update(option.value, format.key, event.target.value)}
                      onBlur={(event) => {
                        const normalized = normalizeExternalFileUrl(event.target.value);
                        if (normalized !== links[option.value][format.key]) update(option.value, format.key, normalized);
                      }}
                      className={FIELD}
                    />
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
