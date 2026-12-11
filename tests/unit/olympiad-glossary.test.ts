import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { GLOSSARY_ENTRIES, glossaryAnchor, glossaryThemes, searchGlossary } from '@/src/data/olympiadGlossary';
import type { OlympiadTheme } from '@/src/admin/types';

const theme = (overrides: Partial<OlympiadTheme>): OlympiadTheme => ({
  id: 'x', title: 'Principe des tiroirs', levelId: 'beta', domain: 'combinatoire', order: 1, stars: 2, keywords: [], competitions: [], status: 'published', ...overrides,
});

describe('glossaire des olympiades', () => {
  it('has 22 sorted entries with unique anchors, an Arabic term and themes', () => {
    expect(GLOSSARY_ENTRIES).toHaveLength(22);
    const terms = GLOSSARY_ENTRIES.map((entry) => entry.term);
    expect(terms).toEqual([...terms].sort((left, right) => left.localeCompare(right, 'fr')));
    expect(new Set(GLOSSARY_ENTRIES.map(glossaryAnchor)).size).toBe(22);
    for (const entry of GLOSSARY_ENTRIES) {
      expect(entry.termAr, entry.term).toMatch(/[؀-ۿ]/);
      expect(entry.themes.length, entry.term).toBeGreaterThan(0);
    }
  });

  it('renders every formula with KaTeX in strict mode', () => {
    for (const entry of GLOSSARY_ENTRIES) {
      for (const text of [entry.definition, entry.example, ...entry.themes.map((ref) => ref.title)]) {
        for (const match of text.matchAll(/\$([^$]+)\$/g)) {
          expect(() => katex.renderToString(match[1], { throwOnError: true, strict: 'error' }), `${entry.term} : ${match[1]}`).not.toThrow();
        }
      }
    }
  });

  it('links published themes and searches without accents, or in Arabic', () => {
    const tiroirs = GLOSSARY_ENTRIES.find((entry) => entry.term === 'Principe des tiroirs')!;
    expect(glossaryAnchor(tiroirs)).toBe('principe-des-tiroirs');
    expect(glossaryThemes(tiroirs, [theme({ id: 'a' }), theme({ id: 'b', levelId: 'alpha' })]).map((item) => item.id)).toEqual(['a']);
    expect(searchGlossary('recurrence').map((entry) => entry.term)).toEqual(['Raisonnement par récurrence']);
    expect(searchGlossary('مبدأ').map((entry) => entry.term)).toEqual(['Principe des tiroirs', 'Principe extrémal']);
    expect(searchGlossary('')).toHaveLength(22);
  });

  it('prerenders the glossary for search engines', async () => {
    const { renderOlympiadGlossaryPage } = await import('@/server/render');
    const page = renderOlympiadGlossaryPage([theme({ id: 'a' })]);
    expect(page.meta.path).toBe('/olympiades/glossaire');
    expect(page.body).toContain('id="principe-des-tiroirs"');
    expect(page.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs"');
  });
});
