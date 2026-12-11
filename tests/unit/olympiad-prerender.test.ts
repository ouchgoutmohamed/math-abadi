import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OlympiadExercise, OlympiadTheme, Resource } from '@/src/admin/types';

const rest = vi.hoisted(() => ({ queryPublished: vi.fn(), getPublished: vi.fn() }));
vi.mock('@/server/firestoreRest', () => rest);

import { resolvePage } from '@/server/page';
import { renderOlympiadLevelPage, renderOlympiadSeriesPage, renderOlympiadThemePage } from '@/server/render';

const theme: OlympiadTheme = {
  id: 'tiroirs', title: 'Principe des tiroirs', titleAr: 'مبدأ الأدراج', levelId: 'beta', domain: 'combinatoire', order: 3, stars: 2,
  keywords: ['pigeonhole'], competitions: ['mmc-junior'], summary: 'Ranger $n+1$ objets dans $n$ tiroirs.', sessions: 3, status: 'published',
};
const exercise = (overrides: Partial<OlympiadExercise>): OlympiadExercise => ({
  id: 'e', themeId: 'tiroirs', levelId: 'beta', domain: 'combinatoire', seriesType: 'entrainement', order: 1, title: 'Chaussettes', stars: 2,
  statement: 'Combien de chaussettes <tirer> ?', hints: ['Pense au pire des cas.'], solution: 'SOLUTION SECRÈTE', status: 'published', ...overrides,
});
const exercises = [exercise({ id: 'a', order: 2, title: 'Deuxième' }), exercise({ id: 'b', order: 1 }), exercise({ id: 'c', seriesType: 'defi', title: 'Défi' })];
const resources = [
  { id: 'f', title: 'Fiche méthode — Principe des tiroirs', type: 'pdf', seriesType: 'fiche-methode', audience: 'tous', pdfUrl: 'https://example.org/fiche.pdf', status: 'published' },
  { id: 'p', title: 'Corrigé professeur', type: 'pdf', seriesType: 'entrainement', audience: 'professeur', pdfUrl: 'https://example.org/prof.pdf', status: 'published' },
  { id: 'q', title: 'Principe des tiroirs — Je vérifie la méthode', type: 'quiz', status: 'published' },
] as unknown as Resource[];

describe('pré-rendu des pages olympiades', () => {
  it('renders a level page with its themes by domain', () => {
    const page = renderOlympiadLevelPage('beta', [theme, { ...theme, id: 'x', levelId: 'alpha', title: 'Autre niveau' }]);
    expect(page.meta.path).toBe('/olympiades/beta');
    expect(page.meta.title).toContain('Olympiades – niveau Bêta (3AC, TC)');
    expect(page.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs"');
    expect(page.body).not.toContain('Autre niveau');
    expect(page.body).toContain('Les thèmes de ce domaine arrivent bientôt.');
  });

  it('renders a theme page without teacher documents or solutions', () => {
    const page = renderOlympiadThemePage(theme, exercises, resources);
    expect(page.meta.path).toBe('/olympiades/beta/combinatoire/principe-des-tiroirs');
    expect(page.meta.title).toContain('Principe des tiroirs – Olympiades Bêta');
    expect(page.body).toContain('مبدأ الأدراج');
    expect(page.body).toContain('https://example.org/fiche.pdf');
    expect(page.body).not.toContain('prof.pdf');
    expect(page.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement"');
    expect(page.body).toContain('(2)');
    expect(page.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs/jeu/q"');
    expect(page.body).not.toContain('SOLUTION SECRÈTE');
    expect(page.meta.jsonLd.some((item) => (item as { '@type'?: string })['@type'] === 'LearningResource')).toBe(true);
  });

  it('renders a series page with escaped statements in order, and no hints or solutions', () => {
    const page = renderOlympiadSeriesPage(theme, 'entrainement', exercises);
    expect(page.meta.path).toBe('/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement');
    expect(page.body.indexOf('Chaussettes')).toBeLessThan(page.body.indexOf('Deuxième'));
    expect(page.body).toContain('&lt;tirer&gt;');
    expect(page.body).not.toContain('Défi');
    expect(page.body).not.toContain('SOLUTION SECRÈTE');
    expect(page.body).not.toContain('pire des cas');
  });
});

describe('adresses olympiades côté serveur', () => {
  beforeEach(() => {
    rest.queryPublished.mockReset();
    rest.queryPublished.mockImplementation(async (collection: string) => {
      if (collection === 'olympiadThemes') return [theme];
      if (collection === 'olympiadExercises') return exercises;
      if (collection === 'resources') return resources;
      return [];
    });
  });

  it('prerenders level, domain tab, theme and series pages', async () => {
    const query = new URLSearchParams();
    expect(await resolvePage('/olympiades/beta', query)).toMatchObject({ kind: 'page', rendered: { meta: { path: '/olympiades/beta' } } });
    expect(await resolvePage('/olympiades/beta/combinatoire', query)).toMatchObject({ kind: 'page', rendered: { meta: { path: '/olympiades/beta' } } });
    expect(await resolvePage('/olympiades/beta/combinatoire/principe-des-tiroirs', query)).toMatchObject({ kind: 'page', rendered: { meta: { path: '/olympiades/beta/combinatoire/principe-des-tiroirs' } } });
    expect(await resolvePage('/olympiades/beta/combinatoire/principe-des-tiroirs/defi', query)).toMatchObject({ kind: 'page', rendered: { meta: { path: '/olympiades/beta/combinatoire/principe-des-tiroirs/defi' } } });
    expect(rest.queryPublished).toHaveBeenCalledWith('olympiadThemes', { levelId: 'beta' });
  });

  it('leaves unknown pages and quiz games to the browser', async () => {
    const query = new URLSearchParams();
    expect(await resolvePage('/olympiades/beta/cuisine', query)).toEqual({ kind: 'spa', status: 404 });
    expect(await resolvePage('/olympiades/beta/combinatoire/inconnu', query)).toEqual({ kind: 'spa', status: 404 });
    expect(await resolvePage('/olympiades/beta/combinatoire/principe-des-tiroirs/jeu/q', query)).toEqual({ kind: 'spa', status: 200 });
    expect(await resolvePage('/olympiades/beta/combinatoire/principe-des-tiroirs/autre', query)).toEqual({ kind: 'spa', status: 200 });
  });
});

describe('plan du site', () => {
  it('lists the online series of each theme', async () => {
    const { buildSitemapEntries } = await import('@/server/sitemap');
    const paths = buildSitemapEntries([], [], [], [theme], [], exercises).map((entry) => entry.path);
    expect(paths).toContain('/olympiades/beta/combinatoire/principe-des-tiroirs/entrainement');
    expect(paths).toContain('/olympiades/beta/combinatoire/principe-des-tiroirs/defi');
    expect(paths).not.toContain('/olympiades/beta/combinatoire/principe-des-tiroirs/ardoise');
  });
});

describe('figures des exercices', () => {
  it('turns a site figure into an image in the prerendered series, and nothing else', () => {
    const withFigure = exercise({ id: 'f', statement: 'Énoncé.\n\n![Triangle ABC](/olympiades/figures/ba-mediane.svg)\n\n![x](https://evil.example/a.svg)' });
    const page = renderOlympiadSeriesPage(theme, 'entrainement', [withFigure]);
    expect(page.body).toContain('<img src="/olympiades/figures/ba-mediane.svg" alt="Triangle ABC"');
    expect(page.body).not.toContain('<img src="https://evil.example');
  });
});
