import { describe, expect, it } from 'vitest';
import {
  findOlympiadTheme,
  olympiadQuizPath,
  olympiadSeriesPath,
  olympiadThemePath,
  recommendOlympiadLevel,
  sortOlympiadThemes,
  starsLabel,
} from '@/src/data/olympiadConfig';
import { parseOlympiadExercisesJson } from '@/src/lib/olympiadImport';
import { buildSitemapEntries } from '@/server/sitemap';
import type { OlympiadTheme } from '@/src/admin/types';

const theme = (overrides: Partial<OlympiadTheme> = {}): OlympiadTheme => ({
  id: 't1',
  title: 'Principe des tiroirs',
  levelId: 'beta',
  domain: 'combinatoire',
  order: 3,
  stars: 2,
  keywords: [],
  competitions: [],
  status: 'published',
  ...overrides,
});

describe('olympiad addresses', () => {
  it('builds readable theme, series and game addresses', () => {
    expect(olympiadThemePath(theme())).toBe('/olympiades/beta/combinatoire/principe-des-tiroirs');
    expect(olympiadSeriesPath(theme(), 'entrainement')).toBe('/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement');
    expect(olympiadQuizPath(theme(), 'q1')).toBe('/olympiades/beta/combinatoire/principe-des-tiroirs/jeu/q1');
  });

  it('finds a theme from its domain and slug only', () => {
    const themes = [theme(), theme({ id: 't2', title: 'Invariants' })];
    expect(findOlympiadTheme(themes, 'combinatoire', 'invariants')?.id).toBe('t2');
    expect(findOlympiadTheme(themes, 'algebre', 'invariants')).toBeNull();
  });

  it('sorts themes by domain of the level, then order', () => {
    const sorted = sortOlympiadThemes([
      theme({ id: 'c2', domain: 'combinatoire', order: 2 }),
      theme({ id: 'g1', domain: 'geometrie', order: 1 }),
      theme({ id: 'a5', domain: 'algebre', order: 5 }),
      theme({ id: 'c1', domain: 'combinatoire', order: 1 }),
    ]);
    expect(sorted.map((item) => item.id)).toEqual(['a5', 'c1', 'c2', 'g1']);
  });

  it('shows 1 to 4 stars', () => {
    expect(starsLabel(2)).toBe('★★');
    expect(starsLabel(9)).toBe('★★★★');
    expect(starsLabel(undefined)).toBe('★');
  });
});

describe('« Par où commencer ? »', () => {
  it('recommends a level from the class and the experience', () => {
    expect(recommendOlympiadLevel('1ac', 'debutant')).toBe('gamma');
    expect(recommendOlympiadLevel('2ac', 'qualifie')).toBe('beta');
    expect(recommendOlympiadLevel('tc', 'deja')).toBe('beta');
    expect(recommendOlympiadLevel('tc', 'qualifie')).toBe('alpha');
    expect(recommendOlympiadLevel('2bac', 'debutant')).toBe('alpha');
    expect(recommendOlympiadLevel('1bac', 'qualifie')).toBe('elite');
    expect(recommendOlympiadLevel('sup', 'debutant')).toBe('universite');
  });
});

describe('olympiad exercise import', () => {
  it('reads a series, numbers each series type and keeps up to 3 hints', () => {
    const result = parseOlympiadExercisesJson(`\`\`\`json
[
  {"seriesType": "bon-depart", "stars": 1, "statement": "Énoncé A", "hints": ["Piste"], "solution": "Correction A"},
  {"seriesType": "entrainement", "statement": "Énoncé B", "solution": "Correction B", "stars": 3},
  {"seriesType": "bon-depart", "statement": "Énoncé C", "hints": ["1", "2", "3"], "solution": "Correction C"}
]
\`\`\``);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.exercises.map((item) => [item.seriesType, item.order])).toEqual([
      ['bon-depart', 1],
      ['entrainement', 1],
      ['bon-depart', 2],
    ]);
    expect(result.exercises[2].hints).toHaveLength(3);
    expect(result.exercises[1].stars).toBe(3);
  });

  it('explains what is wrong', () => {
    const result = parseOlympiadExercisesJson(
      '[{"seriesType": "devoir", "statement": "x", "solution": "y"}, {"seriesType": "defi", "statement": "", "solution": "y", "hints": ["a","b","c","d"]}]'
    );
    expect(result.ok).toBe(false);
    if (result.ok !== false) return;
    expect((result.ok === false ? result.errors : []).join(' ')).toMatch(/seriesType/);
    expect((result.ok === false ? result.errors : []).join(' ')).toMatch(/énoncé/);
    expect((result.ok === false ? result.errors : []).join(' ')).toMatch(/3 indications au plus/);
    expect(parseOlympiadExercisesJson('pas du json').ok).toBe(false);
  });
});

describe('olympiad sitemap', () => {
  it('lists the olympiad home, levels with themes, themes and the annales page', () => {
    const paths = buildSitemapEntries([], [], [], [theme()]).map((entry) => entry.path);
    expect(paths).toContain('/olympiades');
    expect(paths).toContain('/olympiades/beta');
    expect(paths).not.toContain('/olympiades/gamma');
    expect(paths).toContain('/olympiades/beta/combinatoire/principe-des-tiroirs');
    expect(paths).toContain('/olympiades/annales');
  });
});

describe('olympiad prerendered home', () => {
  it('links every level and published theme for Google', async () => {
    const { renderOlympiadHomePage, renderExamsPage } = await import('@/server/render');
    const page = renderOlympiadHomePage([theme()]);
    expect(page.meta.path).toBe('/olympiades');
    expect(page.body).toContain('href="/olympiades/beta"');
    expect(page.body).toContain('href="/olympiades/universite"');
    expect(page.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs"');
    expect(page.body).toContain('href="/olympiades/annales"');

    const annales = renderExamsPage('olympiade', []);
    expect(annales.meta.path).toBe('/olympiades/annales');
    expect(annales.body).toContain('Annales des olympiades');
    expect(annales.body).toContain('href="/olympiades"');
  });
});
