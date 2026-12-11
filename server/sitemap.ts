/**
 * Fonction serveur Vercel (api/sitemap.js) : /sitemap.xml construit à chaque demande (cache 1 h)
 * depuis Firestore. Une leçon, un devoir ou un examen publié dans l'admin y apparaît tout seul.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Course, Exam, Exercise, OlympiadExercise, OlympiadMockTest, OlympiadTheme } from '../src/admin/types';
import { SITE_URL } from '../src/lib/brand';
import { EXAM_CATEGORIES, isExamInCategory } from '../src/lib/examCategories';
import { devoirPath, getAllSections, getItemSection, lessonPath, levelPath } from '../src/lib/seoRoutes';
import { getFiliereIds } from '../src/data/academicConfig';
import {
  OLYMPIADS_PATH,
  OLYMPIAD_LEVELS,
  OLYMPIAD_MOCK_TESTS_PATH,
  olympiadLevelPath,
  olympiadMockTestPath,
  olympiadSeriesPath,
  olympiadThemePath,
} from '../src/data/olympiadConfig';
import { OLYMPIAD_GLOSSARY_PATH } from '../src/data/olympiadGlossary';
import { OLYMPIAD_CALENDAR_PATH } from '../src/lib/olympiadCalendar';
import { OLYMPIAD_PARENTS_PATH, OLYMPIAD_TEACHERS_PATH } from '../src/data/olympiadGuides';
import { queryPublished, type WithMeta } from './firestoreRest';

type Entry = { path: string; lastmod?: string; priority: string; changefreq: string };

function day(value?: string) {
  return value ? value.slice(0, 10) : undefined;
}

function latest(values: Array<string | undefined>) {
  return values.filter(Boolean).sort().pop();
}

export function buildSitemapEntries(
  courses: Array<WithMeta<Course>>,
  exercises: Array<WithMeta<Exercise>>,
  exams: Array<WithMeta<Exam>>,
  olympiadThemes: Array<WithMeta<OlympiadTheme>> = [],
  mockTests: Array<WithMeta<OlympiadMockTest>> = [],
  olympiadExercises: Array<WithMeta<OlympiadExercise>> = []
): Entry[] {
  const entries: Entry[] = [
    { path: '/', priority: '1.0', changefreq: 'daily', lastmod: latest([...courses, ...exercises].map((item) => item.updateTime)) },
    { path: '/curriculum', priority: '0.8', changefreq: 'weekly' },
    { path: '/exercises', priority: '0.8', changefreq: 'weekly', lastmod: latest(exercises.map((item) => item.updateTime)) },
    { path: '/resources', priority: '0.6', changefreq: 'weekly' },
  ];

  for (const category of Object.values(EXAM_CATEGORIES)) {
    const list = exams.filter((exam) => isExamInCategory(exam, category.category));
    entries.push({ path: category.publicPath, priority: '0.7', changefreq: 'weekly', lastmod: latest(list.map((item) => item.updateTime)) });
  }

  // Pages de niveau (et de filière) qui ont au moins une leçon.
  for (const section of getAllSections()) {
    const lessons = courses.filter(
      (course) =>
        course.levelId === section.levelId &&
        (!section.filiereId || getFiliereIds(course).includes(section.filiereId))
    );
    if (lessons.length) {
      entries.push({ path: levelPath(section.levelId, section.filiereId), priority: '0.9', changefreq: 'weekly', lastmod: latest(lessons.map((item) => item.updateTime)) });
    }
  }

  for (const course of courses) {
    if (getItemSection(course).levelId) entries.push({ path: lessonPath(course), priority: '0.9', changefreq: 'weekly', lastmod: course.updateTime });
  }
  for (const exercise of exercises) {
    if (getItemSection(exercise).levelId) entries.push({ path: devoirPath(exercise), priority: '0.7', changefreq: 'monthly', lastmod: exercise.updateTime });
  }

  // Olympiades : accueil, niveaux qui ont des thèmes, thèmes.
  entries.push({ path: OLYMPIADS_PATH, priority: '0.8', changefreq: 'weekly', lastmod: latest(olympiadThemes.map((item) => item.updateTime)) });
  for (const level of OLYMPIAD_LEVELS) {
    const themes = olympiadThemes.filter((theme) => theme.levelId === level.id);
    if (themes.length) {
      entries.push({ path: olympiadLevelPath(level.id), priority: '0.8', changefreq: 'weekly', lastmod: latest(themes.map((item) => item.updateTime)) });
    }
  }
  for (const theme of olympiadThemes) {
    entries.push({ path: olympiadThemePath(theme), priority: '0.8', changefreq: 'weekly', lastmod: theme.updateTime });
    // Séries en ligne du thème (énoncés pré-rendus).
    const own = olympiadExercises.filter((exercise) => exercise.themeId === theme.id);
    for (const seriesType of new Set(own.map((exercise) => exercise.seriesType))) {
      const list = own.filter((exercise) => exercise.seriesType === seriesType);
      entries.push({ path: olympiadSeriesPath(theme, seriesType), priority: '0.6', changefreq: 'monthly', lastmod: latest(list.map((item) => item.updateTime)) });
    }
  }
  entries.push({ path: OLYMPIAD_TEACHERS_PATH, priority: '0.6', changefreq: 'monthly' });
  entries.push({ path: OLYMPIAD_PARENTS_PATH, priority: '0.6', changefreq: 'monthly' });
  entries.push({ path: OLYMPIAD_GLOSSARY_PATH, priority: '0.6', changefreq: 'monthly' });
  entries.push({ path: OLYMPIAD_CALENDAR_PATH, priority: '0.7', changefreq: 'weekly' });
  if (mockTests.length) {
    entries.push({ path: OLYMPIAD_MOCK_TESTS_PATH, priority: '0.7', changefreq: 'monthly', lastmod: latest(mockTests.map((item) => item.updateTime)) });
    for (const test of mockTests) {
      entries.push({ path: olympiadMockTestPath(test), priority: '0.6', changefreq: 'monthly', lastmod: test.updateTime });
    }
  }

  const seen = new Set<string>();
  return entries.filter((entry) => !seen.has(entry.path) && seen.add(entry.path));
}

export function buildSitemapXml(entries: Entry[]) {
  const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escape(`${SITE_URL}${entry.path}`)}</loc>\n${entry.lastmod ? `    <lastmod>${day(entry.lastmod)}</lastmod>\n` : ''}    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  try {
    const [courses, exercises, exams, olympiadThemes, mockTests, olympiadExercises] = await Promise.all([
      queryPublished<Course>('courses'),
      queryPublished<Exercise>('exercises'),
      queryPublished<Exam>('exams'),
      // Règles pas encore publiées ou collection vide : le reste du plan du site reste servi.
      queryPublished<OlympiadTheme>('olympiadThemes').catch(() => []),
      queryPublished<OlympiadMockTest>('olympiadMockTests').catch(() => []),
      queryPublished<OlympiadExercise>('olympiadExercises').catch(() => []),
    ]);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
    res.end(buildSitemapXml(buildSitemapEntries(courses, exercises, exams, olympiadThemes, mockTests, olympiadExercises)));
  } catch (error) {
    console.error('Sitemap failed:', error);
    res.statusCode = 503;
    res.setHeader('Retry-After', '600');
    res.end('Sitemap temporairement indisponible.');
  }
}
