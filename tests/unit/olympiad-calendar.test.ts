import { describe, expect, it } from 'vitest';
import type { CompetitionEvent } from '@/src/admin/types';
import { daysUntil, eventPhase, formatDateFr, formatDateRange, isIsoDate, nextDeadline, sortCalendar, todayIso } from '@/src/lib/olympiadCalendar';
import { validateCompetitionEvent } from '@/src/admin/pages/Olympiades/CompetitionEventForm';

const event = (overrides: Partial<CompetitionEvent>): CompetitionEvent => ({
  id: 'e', competition: 'ministere-regional', title: 'Épreuve régionale', levels: ['beta'], examDate: '2027-03-14', status: 'published', ...overrides,
});

describe('calendrier des olympiades', () => {
  it('checks and formats dates without time-zone shift', () => {
    expect(isIsoDate('2027-02-29')).toBe(false);
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('14/03/2027')).toBe(false);
    expect(todayIso(new Date(2026, 11, 11, 23, 59))).toBe('2026-12-11');
    expect(formatDateFr('2027-03-14')).toBe('14 mars 2027');
    expect(formatDateRange('2027-07-10', '2027-07-20')).toBe('10 au 20 juillet 2027');
    expect(formatDateRange('2027-04-28', '2027-05-03')).toBe('28 avril au 3 mai 2027');
    expect(formatDateRange('2026-12-28', '2027-01-02')).toBe('28 décembre 2026 au 2 janvier 2027');
    expect(formatDateRange('2027-05-01', '2027-05-01')).toBe('1 mai 2027');
    expect(formatDateRange('2027-07-10')).toBe('10 juillet 2027');
    expect(daysUntil('2027-01-01', '2026-12-11')).toBe(21);
  });

  it('tells the phase of an event', () => {
    const e = event({ registrationStart: '2027-01-10', registrationEnd: '2027-02-10', examDate: '2027-03-14', examEndDate: '2027-03-15' });
    expect(eventPhase(e, '2027-01-01')).toBe('inscriptions-a-venir');
    expect(eventPhase(e, '2027-02-10')).toBe('inscriptions-ouvertes');
    expect(eventPhase(e, '2027-02-11')).toBe('epreuve-a-venir');
    expect(eventPhase(e, '2027-03-15')).toBe('en-cours');
    expect(eventPhase(e, '2027-03-16')).toBe('passe');
  });

  it('sorts upcoming then past, and finds the next deadline', () => {
    const a = event({ id: 'a', examDate: '2027-05-01', registrationEnd: '2027-01-15' });
    const b = event({ id: 'b', examDate: '2027-02-01' });
    const old = event({ id: 'old', examDate: '2026-05-01' });
    const { upcoming, past } = sortCalendar([a, old, b], '2026-12-11');
    expect(upcoming.map((item) => item.id)).toEqual(['b', 'a']);
    expect(past.map((item) => item.id)).toEqual(['old']);
    expect(nextDeadline([a, b, old], '2026-12-11')).toMatchObject({ kind: 'inscription', date: '2027-01-15', event: { id: 'a' } });
    expect(nextDeadline([a, b], '2027-01-20')).toMatchObject({ kind: 'epreuve', date: '2027-02-01' });
    expect(nextDeadline([old], '2026-12-11')).toBeNull();
  });

  it('validates the admin form', () => {
    const base = { ...event({}), registrationStart: '', registrationEnd: '', examEndDate: '', verifiedAt: '', officialUrl: '' };
    const { id: _id, ...form } = base;
    expect(validateCompetitionEvent(form)).toBe('');
    expect(validateCompetitionEvent({ ...form, levels: [] })).toMatch(/niveau/);
    expect(validateCompetitionEvent({ ...form, examDate: '' })).toMatch(/épreuve est obligatoire/);
    expect(validateCompetitionEvent({ ...form, registrationEnd: '2027-04-01' })).toMatch(/après l’épreuve/);
    expect(validateCompetitionEvent({ ...form, officialUrl: 'javascript:alert(1)' })).toMatch(/http/);
  });

  it('prerenders the calendar for search engines', async () => {
    const { renderOlympiadCalendarPage } = await import('@/server/render');
    const page = renderOlympiadCalendarPage([event({ officialUrl: 'https://example.org' }), event({ id: 'old', title: 'Ancienne', examDate: '2026-01-01' })], '2026-12-11');
    expect(page.meta.path).toBe('/olympiades/calendrier');
    expect(page.body).toContain('Olympiades régionales – Épreuve régionale');
    expect(page.body).toContain('14 mars 2027');
    expect(page.body.indexOf('Épreuve régionale')).toBeLessThan(page.body.indexOf('Ancienne'));
  });
});
