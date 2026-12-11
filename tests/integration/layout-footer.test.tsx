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
      'Préparation au concours',
    ]);
    // Cours, Devoirs, Olympiades et Examens ont un menu déroulant.
    expect(within(nav).getAllByRole('button').map((button) => button.textContent?.trim())).toEqual([
      'Cours',
      'Devoirs',
      'Olympiades',
      'Examens',
    ]);

    // Olympiades : les niveaux Gamma, Bêta, Alpha…
    await userEvent.click(within(nav).getByRole('button', { name: /Olympiades/ }));
    expect(within(nav).getByRole('link', { name: /Gamma/ })).toHaveAttribute('href', '/olympiades/gamma');
    expect(within(nav).getByRole('link', { name: /Bêta/ })).toHaveAttribute('href', '/olympiades/beta');

    // Examens : nationaux, et régionaux par région.
    await userEvent.click(within(nav).getByRole('button', { name: /Examens/ }));
    expect(within(nav).getByRole('link', { name: /Examens nationaux/ })).toHaveAttribute('href', '/exams?type=national');
    expect(within(nav).getByRole('link', { name: 'Souss-Massa' })).toHaveAttribute('href', '/exams?type=regional&region=souss-massa');
    expect(within(nav).getByRole('link', { name: 'Guelmim-Oued Noun' })).toBeInTheDocument();

    await userEvent.click(within(nav).getByRole('button', { name: /Cours/ }));
    const cycles = within(nav).getByRole('group', { name: 'Cycle' });
    expect(within(cycles).getByRole('button', { name: 'Collège' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(within(cycles).getByRole('button', { name: 'Lycée' }));
    expect(within(nav).getByRole('link', { name: '1ère année baccalauréat' })).toHaveAttribute('href', '/1ere-bac');
    expect(within(nav).getAllByRole('link', { name: 'SM' })[0]).toHaveAttribute('href', '/1ere-bac-sm');
    expect(within(nav).getAllByRole('button').map((button) => button.textContent?.trim())).toContain('Devoirs');
  });

  it('opens a Devoirs menu with the Collège / Lycée switch and links to the filtered devoirs', async () => {
    render(
      <MemoryRouter>
        <Layout>
          <div>Contenu</div>
        </Layout>
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    await userEvent.click(within(nav).getByRole('button', { name: /Devoirs/ }));
    expect(within(nav).getByRole('link', { name: '2ème année collège' })).toHaveAttribute(
      'href',
      '/exercises?cycle=college&niveau=2apic'
    );
    expect(within(nav).getByRole('link', { name: 'Tous les devoirs' })).toHaveAttribute('href', '/exercises');

    const cycles = within(nav).getByRole('group', { name: 'Cycle' });
    await userEvent.click(within(cycles).getByRole('button', { name: 'Lycée' }));
    expect(within(nav).getAllByRole('link', { name: 'SM' })[0]).toHaveAttribute(
      'href',
      '/exercises?cycle=lycee&niveau=1bac&filiere=sm'
    );
  });

  it('shows the lessons of a level when hovering it in the Cours menu', async () => {
    services.courseService.getCourses.mockResolvedValue([
      { id: 'c2', title: 'Puissances', description: 'Chapitre 2 – 2ème année collège : Puissances.', levelId: '2apic', cycleId: 'college' },
      { id: 'c1', title: 'Nombres rationnels', description: 'Chapitre 1 – 2ème année collège : Nombres rationnels.', levelId: '2apic', cycleId: 'college' },
    ]);
    render(
      <MemoryRouter>
        <Layout>
          <div>Contenu</div>
        </Layout>
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    await userEvent.click(within(nav).getByRole('button', { name: /Cours/ }));
    await userEvent.hover(within(nav).getByRole('link', { name: '2ème année collège' }));

    const preview = await within(nav).findByRole('region', { name: 'Leçons de 2ème année collège' });
    await waitFor(() => {
      expect(within(preview).getAllByRole('link').map((link) => link.textContent?.trim())).toEqual([
        '1Chapitre 1 : Nombres rationnels',
        '2Chapitre 2 : Puissances',
        'Voir tout le niveau',
      ]);
    });
    expect(services.courseService.getCourses).toHaveBeenCalledWith({ levelId: '2apic', includeDrafts: false });
  });
});
