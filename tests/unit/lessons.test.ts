import { describe, expect, it } from 'vitest';
import { getChapterNumber, getLessonSummary, sortLessons } from '@/src/lib/lessons';
import { EXAM_CATEGORIES, getExamCategory } from '@/src/lib/examCategories';

describe('lessons', () => {
  it('reads the chapter number written in the description', () => {
    expect(getChapterNumber({ description: 'Chapitre 4 – 1ère année Bac Sciences Mathématiques : Barycentre.' })).toBe(4);
    expect(getChapterNumber({ description: 'Leçon sans numéro' })).toBeNull();
  });

  it('summarises a lesson with its keywords, else « Au programme »', () => {
    expect(getLessonSummary({ title: 'Arithmétique', description: 'x', keywords: ['PGCD', 'PPCM'] })).toEqual({
      text: 'PGCD · PPCM',
      isProgramme: true,
    });
    expect(
      getLessonSummary({
        title: 'Angles',
        description: 'Chapitre 9 – 1ère année collège : Angles. Au programme : angles, somme des angles.',
      })
    ).toEqual({ text: 'angles, somme des angles', isProgramme: true });
    // L'en-tête « Chapitre N – niveau : Titre. » seul n'apporte rien.
    expect(getLessonSummary({ title: 'Dérivation', description: 'Chapitre 2 – 2e année Bac : Dérivation.' })).toEqual({
      text: '',
      isProgramme: false,
    });
  });

  it('sorts lessons in programme order, lessons without number last', () => {
    const sorted = sortLessons([
      { title: 'Produit scalaire', description: 'Chapitre 5 – …' },
      { title: 'Annexe', description: '' },
      { title: 'Notions de logique', description: 'Chapitre 1 – …' },
      { title: 'Barycentre', description: 'Chapitre 4 – …' },
    ]);
    expect(sorted.map((lesson) => lesson.title)).toEqual(['Notions de logique', 'Barycentre', 'Produit scalaire', 'Annexe']);
  });
});

describe('exam categories', () => {
  it('treats exams saved before the sections existed as national exams', () => {
    expect(getExamCategory({})).toBe('national');
    expect(getExamCategory({ category: 'olympiade' })).toBe('olympiade');
    expect(EXAM_CATEGORIES.concours.publicPath).toBe('/concours');
  });
});
