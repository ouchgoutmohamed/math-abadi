import { describe, expect, it } from 'vitest';
import { PLAN_LEVEL_IDS, PARENTS_FAQ, findPlanTheme, numberedPlan } from '@/src/data/olympiadGuides';
import type { OlympiadTheme } from '@/src/admin/types';

const theme = (overrides: Partial<OlympiadTheme>): OlympiadTheme => ({
  id: 'x', title: 'Principe des tiroirs', levelId: 'beta', domain: 'combinatoire', order: 1, stars: 2, keywords: [], competitions: [], status: 'published', ...overrides,
});

describe('espaces Enseignants et Parents', () => {
  it('has 30 numbered sessions per level, with 2 mock tests', () => {
    for (const levelId of PLAN_LEVEL_IDS) {
      const sessions = numberedPlan(levelId).flatMap((month) => month.sessions);
      expect(sessions, levelId).toHaveLength(30);
      expect(sessions.map((item) => item.number)).toEqual(Array.from({ length: 30 }, (_, index) => index + 1));
      expect(sessions.filter((item) => item.session.mockTest).map((item) => item.session.mockTest)).toEqual([1, 2]);
    }
  });

  it('links a session to the published theme with the same title, even from another level', () => {
    const themes = [
      theme({ id: 'tiroirs' }),
      theme({ id: 'parite', title: 'Parité : pair, impair', levelId: 'gamma', domain: 'arithmetique' }),
      theme({ id: 'angles', title: 'Somme des angles d’un triangle et d’un polygone', levelId: 'gamma', domain: 'geometrie' }),
    ];
    const beta = numberedPlan('beta').flatMap((month) => month.sessions);
    expect(findPlanTheme(themes, 'beta', beta[1].session)?.id).toBe('parite');
    expect(findPlanTheme(themes, 'beta', beta[5].session)?.id).toBe('tiroirs');
    expect(findPlanTheme(themes, 'beta', beta[0].session)).toBeNull();
    const gamma = numberedPlan('gamma').flatMap((month) => month.sessions);
    expect(findPlanTheme(themes, 'gamma', gamma[6].session)?.id).toBe('angles');
  });

  it('has 5 parent questions in French and Arabic', () => {
    expect(PARENTS_FAQ).toHaveLength(5);
    for (const item of PARENTS_FAQ) {
      expect(item.answer.length).toBe(item.answerAr.length);
      expect(item.questionAr).toMatch(/[؀-ۿ]/);
    }
  });

  it('prerenders both pages for search engines', async () => {
    const { renderOlympiadParentsPage, renderOlympiadTeachersPage } = await import('@/server/render');
    const teachers = renderOlympiadTeachersPage([theme({ id: 'tiroirs' })]);
    expect(teachers.meta.path).toBe('/olympiades/enseignants');
    expect(teachers.body).toContain('href="/olympiades/beta/combinatoire/principe-des-tiroirs"');
    expect(teachers.body).toContain('S30');
    const parents = renderOlympiadParentsPage();
    expect(parents.body).toContain('dir="rtl"');
    expect(parents.meta.jsonLd.some((item) => (item as { '@type'?: string })['@type'] === 'FAQPage')).toBe(true);
  });
});
