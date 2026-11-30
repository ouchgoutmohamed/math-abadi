import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

import { makeSiteSettings } from '@/src/test/fixtures';

const services = vi.hoisted(() => ({
  cycleService: { getCycles: vi.fn() },
  levelService: { getLevels: vi.fn() },
  curriculumService: { getChapters: vi.fn() },
  courseService: { getCourses: vi.fn() },
  settingsService: { getSiteSettings: vi.fn() },
}));

vi.mock('@/src/lib/firestore', () => ({
  cycleService: services.cycleService,
  levelService: services.levelService,
  curriculumService: services.curriculumService,
  courseService: services.courseService,
  settingsService: services.settingsService,
}));

import { Layout } from '@/src/components/Layout';

describe('Layout footer integration', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    services.cycleService.getCycles.mockResolvedValue([]);
    services.levelService.getLevels.mockResolvedValue([]);
    services.curriculumService.getChapters.mockResolvedValue([]);
    services.courseService.getCourses.mockResolvedValue([]);
    services.settingsService.getSiteSettings.mockResolvedValue(
      makeSiteSettings({
        youtubeUrl: 'https://youtube.com/mathmaroc',
        facebookUrl: 'https://facebook.com/mathmaroc',
        instagramUrl: 'https://instagram.com/mathmaroc',
        tiktokUrl: 'https://tiktok.com/@mathmaroc',
        twitterUrl: 'https://x.com/mathmaroc',
        linkedinUrl: 'https://linkedin.com/in/mathmaroc',
      })
    );
  });

  it('renders the six social links in the footer: Facebook, Instagram, TikTok, YouTube, X, LinkedIn', async () => {
    render(
      <MemoryRouter>
        <Layout>
          <div>Contenu</div>
        </Layout>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText('YouTube')).toHaveAttribute('href', 'https://youtube.com/mathmaroc');
    });

    expect(screen.getByLabelText('Facebook')).toHaveAttribute('href', 'https://facebook.com/mathmaroc');
    expect(screen.getByLabelText('Instagram')).toHaveAttribute('href', 'https://instagram.com/mathmaroc');
    expect(screen.getByLabelText('TikTok')).toHaveAttribute('href', 'https://tiktok.com/@mathmaroc');
    expect(screen.getByLabelText('X')).toHaveAttribute('href', 'https://x.com/mathmaroc');
    expect(screen.getByLabelText('LinkedIn')).toHaveAttribute('href', 'https://linkedin.com/in/mathmaroc');

    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getAllByRole('link').filter((link) => link.getAttribute('target') === '_blank').map((link) => link.getAttribute('aria-label'))
    ).toEqual(['Facebook', 'Instagram', 'TikTok', 'YouTube', 'X', 'LinkedIn']);
  });

  it('shows the main menu in the requested order, with a Collège / Lycée course menu', async () => {
    render(
      <MemoryRouter initialEntries={['/olympiades']}>
        <Layout>
          <div>Contenu</div>
        </Layout>
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getAllByRole('link').map((link) => link.textContent?.trim())).toEqual([
      'Accueil',
      'Devoirs',
      'Olympiades',
      'Ressources',
      'Examens nationaux',
      'Préparation au concours',
    ]);
    expect(within(nav).getByRole('link', { name: 'Olympiades' })).toHaveAttribute('aria-current', 'page');

    await userEvent.click(within(nav).getByRole('button', { name: /Cours/ }));
    const cycles = within(nav).getByRole('group', { name: 'Cycle' });
    expect(within(cycles).getByRole('button', { name: 'Collège' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(within(cycles).getByRole('button', { name: 'Lycée' }));
    expect(within(nav).getByRole('link', { name: '1ère année baccalauréat' })).toHaveAttribute('href', '/curriculum/lycee/1bac');
    expect(within(nav).getAllByRole('link', { name: 'SM' })[0]).toHaveAttribute('href', '/curriculum/lycee/1bac?filiere=sm');
  });
});
