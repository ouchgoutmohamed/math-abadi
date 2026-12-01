import { describe, expect, it, vi } from 'vitest';

vi.mock('@/src/lib/firebase', () => ({ db: {}, storage: {} }));

import { buildStatCounterId, type StatCounter } from '@/src/lib/firestore';
import { aggregateStats, getPeriodRange } from '@/src/admin/lib/statsAggregation';
import { getLessonDocuments, inferDocumentFromTitle } from '@/src/lib/lessonDocuments';
import { makeCourse, makeResource } from '@/src/test/fixtures';

const counter = (overrides: Partial<StatCounter>): StatCounter => ({
  id: 'x',
  period: 'all',
  kind: 'visit',
  courseId: 'c1',
  count: 1,
  ...overrides,
});

describe('buildStatCounterId', () => {
  it('derives the document id from the counter content', () => {
    expect(buildStatCounterId('2026-11-30', { kind: 'visit', courseId: 'c1' })).toBe('2026-11-30__visit__c1');
    expect(buildStatCounterId('all', { kind: 'download', courseId: 'c1', resourceId: 'r1', format: 'pdf' })).toBe(
      'all__download__c1__r1__pdf'
    );
    expect(buildStatCounterId('2026-12-01', { kind: 'preview', courseId: 'c1', resourceId: 'r1', format: 'word' })).toBe(
      '2026-12-01__preview__c1__r1__word'
    );
    expect(buildStatCounterId('all', { kind: 'quiz', courseId: 'c1', resourceId: 'q1', score: 12, total: 15 })).toBe(
      'all__quiz__c1__q1__12-15'
    );
  });
});

describe('aggregateStats', () => {
  const courses = [
    makeCourse({ id: 'c1', title: 'Arithmétique dans N', levelId: 'tc', cycleId: 'lycee' }),
    makeCourse({ id: 'c2', title: 'Barycentre – Cours (version élève)', levelId: '1bac', cycleId: 'lycee' }),
  ];
  const resources = [
    makeResource({ id: 'r1', title: 'Cours élève', category: 'cours', audience: 'eleve' }),
    makeResource({ id: 'r2', title: 'Résumé professeur', category: 'resume', audience: 'professeur' }),
    makeResource({ id: 'q1', title: 'Révision', type: 'quiz' }),
  ];
  const counters = [
    counter({ kind: 'visit', courseId: 'c1', count: 10 }),
    counter({ kind: 'visit', courseId: 'c2', count: 4 }),
    counter({ kind: 'download', courseId: 'c1', resourceId: 'r1', format: 'pdf', count: 5 }),
    counter({ kind: 'download', courseId: 'c1', resourceId: 'r1', format: 'latex', count: 2 }),
    counter({ kind: 'download', courseId: 'c1', resourceId: 'r2', format: 'word', count: 3 }),
    counter({ kind: 'download', courseId: 'c2', resourceId: 'course-pdf', format: 'pdf', count: 6 }),
    counter({ kind: 'preview', courseId: 'c1', resourceId: 'r1', format: 'pdf', count: 8 }),
    counter({ kind: 'preview', courseId: 'c1', resourceId: 'r1', format: 'word', count: 1 }),
    counter({ kind: 'preview', courseId: 'c1', resourceId: 'r3', format: 'pdf', count: 4 }),
    counter({ kind: 'quiz', courseId: 'c1', resourceId: 'q1', score: 12, total: 15, count: 2 }),
    counter({ kind: 'quiz', courseId: 'c1', resourceId: 'q1', score: 15, total: 15, count: 1 }),
  ];

  it('computes totals, lessons, top documents and quizzes', () => {
    const summary = aggregateStats(counters, { courses, resources });

    // Les aperçus sont comptés à part : ils ne gonflent pas les téléchargements.
    expect(summary.totals).toEqual({ previews: 13, downloads: 16, visits: 14, plays: 3, averageNote: 17.3 });
    const lesson = summary.lessons.find((item) => item.courseId === 'c1')!;
    expect(lesson).toMatchObject({ visits: 10, previews: 13, downloads: 10, plays: 3, formats: { pdf: 5, word: 3, latex: 2 } });
    expect(lesson.documents.map((document) => [document.label, document.previews, document.total])).toEqual([
      ['Cours élève', 9, 7],
      ['Résumé professeur', 0, 3],
      ['Document supprimé', 4, 0],
    ]);
    expect(summary.topDocuments[0]).toMatchObject({ label: 'Cours élève', total: 7 });
    expect(summary.topDocuments[1]).toMatchObject({ label: 'Cours élève', total: 6, courseTitle: 'Barycentre – Cours (version élève)' });
    expect(summary.quizzes).toEqual([
      expect.objectContaining({ resourceId: 'q1', title: 'Révision', plays: 3, averageNote: 17.3 }),
    ]);
  });

  it('filters by level', () => {
    const summary = aggregateStats(counters, { courses, resources, levelId: '1bac' });
    expect(summary.totals).toEqual({ previews: 0, downloads: 6, visits: 4, plays: 0, averageNote: null });
    expect(summary.lessons.map((lesson) => lesson.courseId)).toEqual(['c2']);
  });
});

describe('getPeriodRange', () => {
  it('returns the last N days, today included', () => {
    expect(getPeriodRange(7, new Date(2026, 10, 30))).toEqual({ from: '2026-11-24', to: '2026-11-30' });
    expect(getPeriodRange(30, new Date(2026, 2, 5))).toEqual({ from: '2026-02-04', to: '2026-03-05' });
  });
});

describe('lesson documents', () => {
  it('infers the document kind from legacy course titles', () => {
    expect(inferDocumentFromTitle('Barycentre – Cours (version élève)')).toEqual({ category: 'cours', audience: 'eleve' });
    expect(inferDocumentFromTitle('Limites – Série 1 bis (exercices)')).toEqual({ category: 'exercices', audience: '' });
    expect(inferDocumentFromTitle('Angles – Cours (version professeur)')).toEqual({ category: 'cours', audience: 'professeur' });
  });

  it('adds the course PDF unless a lesson document already uses it', () => {
    const course = makeCourse({ id: 'c1', pdfUrl: 'https://example.com/a.pdf' });
    expect(getLessonDocuments(course, []).map((document) => document.id)).toEqual(['course-pdf']);
    const sameFile = makeResource({ id: 'r1', category: 'exercices', audience: 'tous', pdfUrl: 'https://example.com/a.pdf' });
    expect(getLessonDocuments(course, [sameFile]).map((document) => document.id)).toEqual(['r1']);
    // Un document « Cours » déjà classé évite d'afficher deux lignes « Cours ».
    const otherCourse = makeResource({ id: 'r2', category: 'cours', audience: 'eleve', pdfUrl: 'https://example.com/b.pdf' });
    expect(getLessonDocuments(course, [otherCourse]).map((document) => document.id)).toEqual(['r2']);
    const exercises = makeResource({ id: 'r3', category: 'exercices', audience: 'tous', pdfUrl: 'https://example.com/c.pdf' });
    expect(getLessonDocuments(course, [exercises]).map((document) => document.id)).toEqual(['r3', 'course-pdf']);
  });
});
