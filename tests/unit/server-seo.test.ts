import { describe, expect, it } from 'vitest';

import { buildHtml, renderDevoirPage, renderLessonPage, renderSectionPage } from '@/server/render';
import { buildSitemapEntries, buildSitemapXml } from '@/server/sitemap';
import { makeCourse, makeExercise, makeResource } from '@/src/test/fixtures';

const INDEX = `<!doctype html>
<html lang="fr">
  <head>
    <title>Les maths pour tous, du collège au bac | Abadi Maths</title>
    <meta
      data-prerender=""
      name="description"
      content="Plateforme éducative"
    />
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`;

const drive = (id: string) => `https://drive.google.com/uc?export=download&id=${id}`;

const course = makeCourse({
  id: 'arith',
  title: 'Arithmétique dans ℕ',
  cycleId: 'lycee',
  levelId: 'tc',
  filiereIds: [],
  description: 'Chapitre 1 du Tronc Commun : parité, PGCD et PPCM.',
  keywords: ['PGCD', 'PPCM', 'nombres premiers'],
});

describe('HTML sent to Google', () => {
  it('writes the lesson title, level, keywords, documents and text in the page', () => {
    const rendered = renderLessonPage(
      course,
      [
        makeResource({ id: 'r1', title: 'Arithmétique – Cours', category: 'cours', audience: 'eleve', fileUrl: '', pdfUrl: drive('coursPdf0000000000'), wordUrl: drive('coursWord000000000') }),
        makeResource({ id: 'r2', title: 'Arithmétique – Série 1 – Corrigé', category: 'exercices-corriges', audience: 'tous', fileUrl: '', latexUrl: drive('serieTex0000000000') }),
      ],
      [makeExercise({ id: 'd1', title: 'Devoir n°1', levelId: 'tc', filiereIds: [] })]
    );
    const html = buildHtml(INDEX, rendered);

    expect(html).toContain('<html lang="fr">');
    expect(html).toContain('<title>Arithmétique dans ℕ – Tronc commun | Abadi Maths</title>');
    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<link rel="canonical" href="https://www.abdellahabadi.com/tronc-commun/arithmetique-dans-n" data-prerender="/tronc-commun/arithmetique-dans-n" />');
    expect(html).toContain('property="og:title" content="Arithmétique dans ℕ – Tronc commun | Abadi Maths"');
    expect(html).toContain('property="og:image"');

    const root = html.split('<div id="root">')[1];
    expect(root).toContain('<h1');
    expect(root).toContain('Arithmétique dans ℕ');
    expect(root).toContain('Niveau : Tronc commun');
    expect(root).toContain('PGCD');
    expect(root).toContain('nombres premiers');
    expect(root).toContain('Documents de la leçon');
    // Les liens Google Drive restent tels quels.
    expect(root).toContain(`href="${drive('coursPdf0000000000').replace(/&/g, '&amp;')}"`);
    expect(root).toContain('href="/tronc-commun/devoirs/devoir-1"');
    expect(root).toContain('Accueil');
  });

  it('describes the lesson with schema.org LearningResource and a BreadcrumbList', () => {
    const { meta } = renderLessonPage(course, [], []);
    const [lesson, breadcrumb] = meta.jsonLd as Array<Record<string, any>>;
    expect(lesson['@type']).toBe('LearningResource');
    expect(lesson.educationalLevel).toBe('Tronc commun');
    expect(lesson.about.name).toBe('Mathématiques');
    expect(lesson.keywords).toContain('PGCD');
    expect(lesson.author.name).toBe('Abdellah El Abbadi');
    expect(lesson.inLanguage).toBe('fr');
    expect(breadcrumb['@type']).toBe('BreadcrumbList');
    expect(breadcrumb.itemListElement.map((item: any) => item.name)).toEqual(['Accueil', 'Tronc commun', 'Arithmétique dans ℕ']);
    expect(meta.description.length).toBeLessThanOrEqual(150);
  });

  it('never lets a title close the JSON-LD script', () => {
    const html = buildHtml(INDEX, renderLessonPage({ ...course, title: 'Test </script><b>' }, [], []));
    expect(html).not.toContain('</script><b>');
  });

  it('renders devoir and level pages', () => {
    const devoir = renderDevoirPage(
      makeExercise({
        title: 'Devoir n°1',
        levelId: '2bac',
        filiereIds: ['sp'],
        documents: [{ kind: 'surveille', version: 1, part: 'enonce', pdfUrl: drive('dsPdf0000000000000') }],
      })
    );
    expect(devoir.meta.path).toBe('/2eme-bac-pc-svt/devoirs/devoir-1');
    expect(devoir.body).toContain('Devoir surveillé');

    const level = renderSectionPage({ levelId: 'tc', filiereId: '' }, [course], []);
    expect(level.meta.path).toBe('/tronc-commun');
    expect(level.body).toContain('href="/tronc-commun/arithmetique-dans-n"');
  });
});

describe('sitemap.xml', () => {
  it('lists lessons, devoirs, level pages and exam pages', () => {
    const entries = buildSitemapEntries(
      [{ ...course, updateTime: '2026-12-01T10:00:00Z' }],
      [{ ...makeExercise({ id: 'd1', title: 'Devoir n°1', levelId: 'tc', filiereIds: [] }), updateTime: '2026-12-02T10:00:00Z' }],
      []
    );
    const xml = buildSitemapXml(entries);
    expect(xml).toContain('<loc>https://www.abdellahabadi.com/tronc-commun/arithmetique-dans-n</loc>');
    expect(xml).toContain('<loc>https://www.abdellahabadi.com/tronc-commun/devoirs/devoir-1</loc>');
    expect(xml).toContain('<loc>https://www.abdellahabadi.com/tronc-commun</loc>');
    expect(xml).toContain('<loc>https://www.abdellahabadi.com/exams</loc>');
    expect(xml).toContain('<lastmod>2026-12-01</lastmod>');
    expect(xml).not.toContain('/admin');
  });
});
