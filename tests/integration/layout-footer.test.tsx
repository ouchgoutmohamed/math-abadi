import React from 'react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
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
        instagramUrl: 'https://instagram.com/mathmaroc',
        facebookUrl: 'https://facebook.com/mathmaroc',
        twitterUrl: 'https://x.com/mathmaroc',
      })
    );
  });

  it('renders four configured social links in the footer', async () => {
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

    expect(screen.getByLabelText('Instagram')).toHaveAttribute('href', 'https://instagram.com/mathmaroc');
    expect(screen.getByLabelText('Facebook')).toHaveAttribute('href', 'https://facebook.com/mathmaroc');
    expect(screen.getByLabelText('X / Twitter')).toHaveAttribute('href', 'https://x.com/mathmaroc');
  });
});
