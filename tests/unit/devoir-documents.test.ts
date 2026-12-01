import { describe, expect, it } from 'vitest';

import {
  getDevoirDocuments,
  getDevoirFormats,
  getLegacyDevoirLinks,
  groupDevoirVariants,
  inferDevoirKind,
} from '@/src/lib/devoirDocuments';

describe('devoir documents', () => {
  it('guesses the kind of an older devoir from its title', () => {
    expect(inferDevoirKind('Devoir maison n°1 – Semestre 1')).toBe('maison');
    expect(inferDevoirKind('Devoir surveillé n°2')).toBe('surveille');
    expect(inferDevoirKind('Contrôle continu 1')).toBe('surveille');
    expect(inferDevoirKind('Série de révision')).toBe('autre');
  });

  it('keeps the listed documents, with web links only', () => {
    const documents = getDevoirDocuments({
      title: 'Devoir n°1',
      fileUrl: 'https://example.com/ancien.pdf',
      documents: [
        { kind: 'surveille', version: 1, part: 'enonce', pdfUrl: 'https://example.com/ds1.pdf', latexUrl: 'javascript:alert(1)' },
        { kind: 'surveille', version: 2, part: 'corrige', wordUrl: '' },
      ],
    });

    expect(documents).toEqual([
      { kind: 'surveille', version: 1, part: 'enonce', label: '', pdfUrl: 'https://example.com/ds1.pdf', wordUrl: '', latexUrl: '' },
    ]);
  });

  it('turns an older devoir into its énoncé and corrigé', () => {
    expect(
      getDevoirDocuments({ title: 'Devoir maison n°3', fileUrl: 'https://example.com/s.pdf', correctionUrl: 'https://example.com/c.pdf' })
    ).toEqual([
      { kind: 'maison', version: 1, part: 'enonce', pdfUrl: 'https://example.com/s.pdf' },
      { kind: 'maison', version: 1, part: 'corrige', pdfUrl: 'https://example.com/c.pdf' },
    ]);
  });

  it('groups by version and names « Version N » only when there are several', () => {
    const variants = groupDevoirVariants([
      { kind: 'surveille', version: 2, part: 'enonce', pdfUrl: 'https://x/ds2.pdf' },
      { kind: 'autre', version: 1, part: 'enonce', label: 'Devoir de synthèse', pdfUrl: 'https://x/syn.pdf' },
      { kind: 'surveille', version: 1, part: 'corrige', pdfUrl: 'https://x/ds1c.pdf' },
      { kind: 'surveille', version: 1, part: 'enonce', pdfUrl: 'https://x/ds1.pdf' },
      { kind: 'maison', version: 1, part: 'enonce', pdfUrl: 'https://x/dm.pdf' },
    ]);

    expect(variants.map((variant) => [variant.label, Boolean(variant.enonce), Boolean(variant.corrige)])).toEqual([
      ['Devoir maison', true, false],
      ['Devoir surveillé – Version 1', true, true],
      ['Devoir surveillé – Version 2', true, false],
      ['Devoir de synthèse', true, false],
    ]);
  });

  it('fills the older « Sujet » / « Corrigé » links and lists the formats', () => {
    const documents = [
      { kind: 'surveille' as const, version: 1, part: 'corrige' as const, wordUrl: 'https://x/ds1c.docx' },
      { kind: 'maison' as const, version: 1, part: 'enonce' as const, pdfUrl: 'https://x/dm.pdf', latexUrl: 'https://x/dm.tex' },
    ];
    expect(getLegacyDevoirLinks(documents)).toEqual({ fileUrl: 'https://x/dm.pdf', correctionUrl: 'https://x/ds1c.docx' });
    expect(getDevoirFormats(documents)).toEqual(['PDF', 'Word', 'LaTeX']);
  });
});
