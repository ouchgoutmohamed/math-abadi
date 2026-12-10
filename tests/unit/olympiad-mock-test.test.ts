import { describe, expect, it } from 'vitest';
import { formatClock, formatDurationMin, parseMockTestExercisesJson } from '../../src/lib/olympiadMockTest';
import { olympiadMockTestPath } from '../../src/data/olympiadConfig';

describe('tests blancs — outils', () => {
  it('reads the exercises JSON and reports errors', () => {
    const ok = parseMockTestExercisesJson('```json\n{"exercises": [{"title": "A", "statement": "x", "hints": ["h"], "solution": "s", "themeId": "t1"}]}\n```');
    expect(ok).toEqual({ ok: true, exercises: [{ title: 'A', statement: 'x', hints: ['h'], solution: 's', grading: '', themeId: 't1' }] });

    const bad = parseMockTestExercisesJson('[{"statement": "", "solution": "s", "hints": ["1", "2", "3", "4"]}]');
    expect(bad.ok).toBe(false);
    expect(bad.ok === false ? bad.errors : []).toEqual([
      'Exercice 1 : « statement » (énoncé) est vide.',
      'Exercice 1 : 3 indications au plus (4 reçues).',
    ]);
    expect(parseMockTestExercisesJson('rien').ok).toBe(false);
  });

  it('formats durations, clocks and addresses', () => {
    expect(formatDurationMin(150)).toBe('2 h 30');
    expect(formatDurationMin(120)).toBe('2 h');
    expect(formatDurationMin(45)).toBe('45 min');
    expect(formatClock(3725)).toBe('01:02:05');
    expect(formatClock(-4)).toBe('00:00:00');
    expect(olympiadMockTestPath({ levelId: 'beta', number: 2 })).toBe('/olympiades/tests-blancs/beta/2');
  });
});
