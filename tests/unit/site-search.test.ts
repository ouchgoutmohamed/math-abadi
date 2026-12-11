import { describe, expect, it } from 'vitest';

import { getExamDocuments, getLegacyExamLinks } from '@/src/lib/examDocuments';
import { buildSearchIndex, searchSite } from '@/src/lib/siteSearch';
import { makeCourse, makeExam, makeExercise } from '@/src/test/fixtures';

const index = buildSearchIndex({
  courses: [
    makeCourse({ id: 'c1', title: 'Arithmétique dans ℕ', levelId: 'tc', filiereIds: [], keywords: ['PGCD', 'PPCM', 'nombres premiers'] }),
    makeCourse({ id: 'c2', title: 'Continuité', levelId: '2bac', filiereIds: ['sp'], keywords: ['TVI'] }),
  ],
  exercises: [makeExercise({ id: 'd1', title: 'Devoir n°2', levelId: 'tc', filiereIds: [] })],
  exams: [makeExam({ id: 'e1', title: 'Bac 2023 SX', levelId: '2bac', year: 2023 })],
  themes: [],
});

describe('site search', () => {
  it('finds lessons by title or keyword, without accents', () => {
    expect(searchSite(index, 'arithmetique').map((item) => item.path)).toEqual(['/tronc-commun/arithmetique-dans-n']);
    expect(searchSite(index, 'pgcd')[0].title).toBe('Arithmétique dans ℕ');
    expect(searchSite(index, 'CONTINUITÉ')[0].path).toBe('/2eme-bac-pc-svt/continuite');
  });

  it('finds devoirs and exams, and ignores too short searches', () => {
    expect(searchSite(index, 'devoir 2')[0]).toMatchObject({ kind: 'devoir', path: '/tronc-commun/devoirs/devoir-2' });
    expect(searchSite(index, 'bac 2023')[0]).toMatchObject({ kind: 'examen', path: '/exams' });
    expect(searchSite(index, 'a')).toEqual([]);
    expect(searchSite(index, 'introuvable')).toEqual([]);
  });
});

describe('exam documents', () => {
  it('orders énoncé, indications, correction and falls back to the old sujet / corrigé', () => {
    const documents = getExamDocuments({
      documents: [
        { part: 'corrige', pdfUrl: 'https://x/c.pdf' },
        { part: 'enonce', wordUrl: 'https://x/e.docx', latexUrl: 'javascript:alert(1)' },
        { part: 'indications', pdfUrl: '' },
      ],
    });
    expect(documents.map((document) => [document.label, document.wordUrl || document.pdfUrl, document.latexUrl])).toEqual([
      ['Énoncé', 'https://x/e.docx', ''],
      ['Correction', 'https://x/c.pdf', ''],
    ]);
    expect(getExamDocuments({ fileUrl: 'https://x/s.pdf', correctionUrl: 'https://x/k.pdf' }).map((document) => document.label)).toEqual([
      'Énoncé',
      'Correction',
    ]);
    expect(getLegacyExamLinks(documents)).toEqual({ fileUrl: 'https://x/e.docx', correctionUrl: 'https://x/c.pdf' });
  });
});

describe('exam type (national / regional)', () => {
  it('uses the saved type, else the region or the level', async () => {
    const { getExamScope, getRegionName } = await import('@/src/data/examRegions');
    expect(getExamScope({ scope: 'regional', region: 'souss-massa', levelId: '2bac' })).toBe('regional');
    expect(getExamScope({ levelId: '2bac' })).toBe('national');
    expect(getExamScope({ levelId: '3apic' })).toBe('regional');
    expect(getExamScope({ levelId: '1bac' })).toBe('regional');
    expect(getExamScope({ region: 'guelmim-oued-noun', levelId: '2bac' })).toBe('regional');
    expect(getRegionName('laayoune-sakia-el-hamra')).toBe('Laâyoune-Sakia El Hamra');
  });
});
