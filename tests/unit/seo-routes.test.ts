import { describe, expect, it } from 'vitest';

import {
  devoirPath,
  findBySlug,
  getAllSections,
  lessonDescription,
  lessonPageTitle,
  lessonPath,
  levelPath,
  parseSectionSlug,
  sectionSlug,
  slugify,
} from '@/src/lib/seoRoutes';

describe('readable addresses', () => {
  it('turns titles into clean slugs', () => {
    expect(slugify('Arithmétique dans ℕ')).toBe('arithmetique-dans-n');
    expect(slugify('Arithmétique dans N')).toBe('arithmetique-dans-n');
    expect(slugify('Devoir n°1 – Semestre 1')).toBe('devoir-1-semestre-1');
    expect(slugify('Ensembles de nombres N, Z, D, Q, R')).toBe('ensembles-de-nombres-n-z-d-q-r');
    expect(slugify("Limite d'une suite")).toBe('limite-d-une-suite');
  });

  it('builds lesson, devoir and level addresses with the filière when the level has one', () => {
    expect(lessonPath({ title: 'Arithmétique dans ℕ', levelId: 'tc', filiereIds: [] })).toBe('/tronc-commun/arithmetique-dans-n');
    expect(lessonPath({ title: 'Continuité', levelId: '2bac', filiereIds: ['sp'] })).toBe('/2eme-bac-pc-svt/continuite');
    expect(lessonPath({ title: 'Barycentre', levelId: '1bac', filiereIds: ['sc-exp'] })).toBe('/1ere-bac-se/barycentre');
    expect(devoirPath({ title: 'Devoir n°1 – Semestre 1', levelId: 'tc' })).toBe('/tronc-commun/devoirs/devoir-1-semestre-1');
    expect(levelPath('3apic')).toBe('/3eme-annee-college');
    expect(levelPath('2bac', 'eco')).toBe('/2eme-bac-eco');
  });

  it('reads every section address back', () => {
    for (const section of getAllSections()) {
      expect(parseSectionSlug(sectionSlug(section.levelId, section.filiereId))).toEqual(section);
    }
    expect(parseSectionSlug('admin')).toBeNull();
    expect(parseSectionSlug('exercises')).toBeNull();
  });

  it('finds the lesson of an address, even when several filières share the same title', () => {
    const courses = [
      { id: 'sm', title: 'Continuité', levelId: '2bac', filiereIds: ['sm'] },
      { id: 'sp', title: 'Continuité', levelId: '2bac', filiereIds: ['sp'] },
      { id: 'tc', title: 'Arithmétique dans ℕ', levelId: 'tc', filiereIds: [] },
    ];
    expect(findBySlug(courses, '2eme-bac-pc-svt', 'continuite')?.id).toBe('sp');
    expect(findBySlug(courses, '2eme-bac-sm', 'continuite')?.id).toBe('sm');
    expect(findBySlug(courses, 'tronc-commun', 'arithmetique-dans-n')?.id).toBe('tc');
    expect(findBySlug(courses, 'tronc-commun', 'continuite')).toBeNull();
  });

  it('writes the page title and a description of at most 150 characters', () => {
    const course = {
      title: 'Arithmétique dans ℕ',
      levelId: 'tc',
      filiereIds: [],
      keywords: ['PGCD', 'PPCM', 'nombres premiers', 'divisibilité', 'décomposition en facteurs premiers', 'parité'],
    };
    expect(lessonPageTitle(course)).toBe('Arithmétique dans ℕ – Tronc commun');
    const description = lessonDescription(course);
    expect(description.length).toBeLessThanOrEqual(150);
    expect(description.startsWith('Arithmétique dans ℕ (Tronc commun) : cours, résumé et exercices corrigés – PGCD, PPCM')).toBe(true);
  });
});
