/**
 * Fonction serveur Vercel (api/page.js, construite depuis ce fichier par scripts/build-api.mjs).
 *
 * - Adresses lisibles (/tronc-commun/arithmetique-dans-n…) : renvoie index.html avec les balises
 *   et le contenu de la page déjà écrits, pour Google. React prend ensuite le relais.
 * - Anciennes adresses (/curriculum/…/course/ID, /curriculum/lycee/tc, /exercises/ID) : redirection 301.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { CompetitionEvent, Course, Exam, ExamCategory, Exercise, OlympiadExercise, OlympiadTheme, Resource } from '../src/admin/types';
import { findOlympiadTheme, getOlympiadLevel, isOlympiadDomain, isOlympiadSeriesType } from '../src/data/olympiadConfig';
import { devoirPath, findBySlug, lessonPath, levelPath, parseSectionSlug } from '../src/lib/seoRoutes';
import { getAcademicFilieres, getAcademicLevel } from '../src/data/academicConfig';
import { getPublished, queryPublished } from './firestoreRest';
import {
  buildHtml,
  renderDevoirPage,
  renderExamsPage,
  renderLessonPage,
  renderOlympiadCalendarPage,
  renderOlympiadGlossaryPage,
  renderOlympiadHomePage,
  renderOlympiadLevelPage,
  renderOlympiadSeriesPage,
  renderOlympiadThemePage,
  renderOlympiadParentsPage,
  renderOlympiadTeachersPage,
  renderSectionPage,
  type RenderedPage,
} from './render';

const EXAM_PATHS: Record<string, ExamCategory> = { '/exams': 'national', '/olympiades/annales': 'olympiade', '/concours': 'concours' };

let indexCache: { html: string; at: number } | null = null;

async function loadIndexHtml(origin: string) {
  if (indexCache && Date.now() - indexCache.at < 5 * 60 * 1000) return indexCache.html;
  const response = await fetch(`${origin}/index.html`, { headers: { 'x-prerender-fetch': '1' } });
  if (!response.ok) throw new Error(`index.html: ${response.status}`);
  const html = await response.text();
  indexCache = { html, at: Date.now() };
  return html;
}

export type PageResult =
  | { kind: 'redirect'; location: string }
  | { kind: 'page'; rendered: RenderedPage }
  | { kind: 'spa'; status: number };

/** Décide quoi renvoyer pour une adresse (sans toucher à la réponse HTTP : testable). */
export async function resolvePage(path: string, query: URLSearchParams): Promise<PageResult> {
  const segments = path.split('/').filter(Boolean).map((segment) => decodeURIComponent(segment));

  // Anciennes adresses : redirection permanente vers l'adresse lisible.
  if (segments[0] === 'curriculum') {
    if (segments.length === 3 && getAcademicLevel(segments[2])) {
      const filiere = query.get('filiere') || '';
      const valid = getAcademicFilieres(segments[2]).some((item) => item.id === filiere);
      return { kind: 'redirect', location: levelPath(segments[2], valid ? filiere : '') };
    }
    if (segments.length === 5 && segments[3] === 'course') {
      const course = await getPublished<Course>('courses', segments[4]);
      return course ? { kind: 'redirect', location: lessonPath(course) } : { kind: 'spa', status: 404 };
    }
    return { kind: 'spa', status: 200 };
  }
  if (segments[0] === 'exercises' && segments.length === 2) {
    const exercise = await getPublished<Exercise>('exercises', segments[1]);
    return exercise ? { kind: 'redirect', location: devoirPath(exercise) } : { kind: 'spa', status: 404 };
  }

  if (path === '/olympiades') {
    const themes = await queryPublished<OlympiadTheme>('olympiadThemes');
    return { kind: 'page', rendered: renderOlympiadHomePage(themes) };
  }
  if (path === '/olympiades/enseignants') {
    const themes = await queryPublished<OlympiadTheme>('olympiadThemes');
    return { kind: 'page', rendered: renderOlympiadTeachersPage(themes) };
  }
  if (path === '/olympiades/calendrier') {
    const events = await queryPublished<CompetitionEvent>('competitionEvents').catch(() => []);
    return { kind: 'page', rendered: renderOlympiadCalendarPage(events) };
  }
  if (path === '/olympiades/glossaire') {
    const themes = await queryPublished<OlympiadTheme>('olympiadThemes');
    return { kind: 'page', rendered: renderOlympiadGlossaryPage(themes) };
  }
  if (path === '/olympiades/parents') {
    return { kind: 'page', rendered: renderOlympiadParentsPage() };
  }

  // Olympiades : niveau (et onglet de domaine), thème, série d'exercices. Les jeux QCM restent côté navigateur.
  const olympiadLevel = segments[0] === 'olympiades' ? getOlympiadLevel(segments[1]) : null;
  if (olympiadLevel) {
    if (segments.length > 5 || (segments.length === 5 && !isOlympiadSeriesType(segments[4]))) return { kind: 'spa', status: 200 };
    if (segments.length === 3 && !isOlympiadDomain(segments[2])) return { kind: 'spa', status: 404 };
    const themes = await queryPublished<OlympiadTheme>('olympiadThemes', { levelId: olympiadLevel.id });
    if (segments.length <= 3) return { kind: 'page', rendered: renderOlympiadLevelPage(olympiadLevel.id, themes) };
    const theme = findOlympiadTheme(themes, segments[2], segments[3]);
    if (!theme) return { kind: 'spa', status: 404 };
    const exercises = await queryPublished<OlympiadExercise>('olympiadExercises', { themeId: theme.id });
    if (segments.length === 5) return { kind: 'page', rendered: renderOlympiadSeriesPage(theme, segments[4] as OlympiadExercise['seriesType'], exercises) };
    const resources = await queryPublished<Resource>('resources', { courseId: theme.id });
    return { kind: 'page', rendered: renderOlympiadThemePage(theme, exercises, resources) };
  }

  const examCategory = EXAM_PATHS[`/${segments.join('/')}`];
  if (examCategory) {
    const exams = await queryPublished<Exam>('exams');
    return { kind: 'page', rendered: renderExamsPage(examCategory, exams) };
  }

  const section = parseSectionSlug(segments[0]);
  if (!section) return { kind: 'spa', status: 200 };

  if (segments.length === 1) {
    const [courses, exercises] = await Promise.all([
      queryPublished<Course>('courses', { levelId: section.levelId }),
      queryPublished<Exercise>('exercises', { levelId: section.levelId }),
    ]);
    return { kind: 'page', rendered: renderSectionPage(section, courses, exercises) };
  }

  if (segments.length === 3 && segments[1] === 'devoirs') {
    const exercises = await queryPublished<Exercise>('exercises', { levelId: section.levelId });
    const exercise = findBySlug(exercises, segments[0], segments[2]);
    if (!exercise) return { kind: 'spa', status: 404 };
    if (devoirPath(exercise) !== `/${segments.join('/')}`) return { kind: 'redirect', location: devoirPath(exercise) };
    const course = exercise.courseId ? await getPublished<Course>('courses', exercise.courseId) : null;
    return { kind: 'page', rendered: renderDevoirPage(exercise, course) };
  }

  if (segments.length === 2) {
    const courses = await queryPublished<Course>('courses', { levelId: section.levelId });
    const course = findBySlug(courses, segments[0], segments[1]);
    if (!course) return { kind: 'spa', status: 404 };
    // Une leçon commune à plusieurs filières a une seule adresse officielle.
    if (lessonPath(course) !== `/${segments.join('/')}`) return { kind: 'redirect', location: lessonPath(course) };
    const [resources, exercises] = await Promise.all([
      queryPublished<Resource>('resources', { courseId: course.id }),
      queryPublished<Exercise>('exercises', { courseId: course.id }),
    ]);
    return { kind: 'page', rendered: renderLessonPage(course, resources, exercises) };
  }

  return { kind: 'spa', status: 404 };
}

function getOrigin(req: IncomingMessage) {
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'www.abdellahabadi.com';
  const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
  return `${proto.split(',')[0]}://${host.split(',')[0]}`;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || '/', 'https://local');
  const rawPath = url.searchParams.get('path') || url.pathname;
  const path = `/${rawPath.split('/').filter(Boolean).join('/')}`;
  url.searchParams.delete('path');
  const origin = getOrigin(req);

  let result: PageResult;
  try {
    result = await resolvePage(path, url.searchParams);
  } catch (error) {
    // Firestore indisponible : on sert la page habituelle, React affichera le contenu.
    console.error('Prerender failed:', error);
    result = { kind: 'spa', status: 200 };
  }

  if (result.kind === 'redirect') {
    // Vercel ajoute les morceaux de l'adresse (cycle, level, id…) à la requête : on ne les recopie pas.
    const rest = url.searchParams;
    for (const key of ['filiere', 'cycle', 'level', 'id', 'section', 'rest', 'category']) rest.delete(key);
    const search = rest.toString();
    res.statusCode = 301;
    res.setHeader('Location', `${result.location}${search ? `?${search}` : ''}`);
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600');
    res.end();
    return;
  }

  let indexHtml: string;
  try {
    indexHtml = await loadIndexHtml(origin);
  } catch (error) {
    console.error('index.html unavailable:', error);
    res.statusCode = 302;
    res.setHeader('Location', '/');
    res.end();
    return;
  }

  res.statusCode = result.kind === 'page' ? 200 : result.status;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // Cache court au CDN : une leçon ajoutée dans l'admin apparaît en quelques minutes.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
  res.end(result.kind === 'page' ? buildHtml(indexHtml, result.rendered) : indexHtml);
}
