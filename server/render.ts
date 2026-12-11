/**
 * HTML envoyé à Google (et au navigateur avant que React ne démarre) : balises de la page
 * (title, description, canonical, Open Graph, JSON-LD) et contenu visible de la leçon, du devoir
 * ou du niveau. React remplace ensuite ce contenu par la page interactive habituelle.
 */
import type { CompetitionEvent, Course, DocumentCategory, Exam, ExamCategory, Exercise, OlympiadExercise, OlympiadTheme, Resource } from '../src/admin/types';
import { DOCUMENT_CATEGORY_OPTIONS } from '../src/admin/types';
import { BRAND_LOGO_URL, BRAND_NAME, SITE_URL } from '../src/lib/brand';
import { getDevoirDocuments, groupDevoirVariants } from '../src/lib/devoirDocuments';
import { EXAM_CATEGORIES, isExamInCategory } from '../src/lib/examCategories';
import { getLessonDocuments } from '../src/lib/lessonDocuments';
import { getExamDocuments } from '../src/lib/examDocuments';
import { getLessonSummary, sortLessons } from '../src/lib/lessons';
import {
  devoirDescription,
  devoirPageTitle,
  devoirPath,
  getItemSection,
  getSectionLabel,
  lessonDescription,
  lessonPageTitle,
  lessonPath,
  levelPath,
  truncateDescription,
  type Section,
} from '../src/lib/seoRoutes';
import { getAcademicFiliere, getAcademicFilieres, getAcademicLevel, getFiliereIds } from '../src/data/academicConfig';
import {
  OLYMPIADS_PATH,
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_LEVELS,
  olympiadLevelPath,
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_DOCUMENT_TYPE_ORDER,
  OLYMPIAD_DOMAINS,
  OLYMPIAD_SERIES_TYPE_ORDER,
  getOlympiadLevel,
  olympiadQuizPath,
  olympiadSeriesPath,
  olympiadThemePath,
  sortOlympiadThemes,
  starsLabel,
  type OlympiadLevelId,
  type OlympiadSeriesType,
} from '../src/data/olympiadConfig';
import {
  CLUB_GUIDE,
  OLYMPIAD_PARENTS_PATH,
  OLYMPIAD_TEACHERS_PATH,
  PARENTS_FAQ,
  PARENTS_INTRO,
  PLAN_LEVEL_IDS,
  REGISTRATION_TIPS,
  SESSION_FLOW,
  TEACHERS_INTRO,
  findPlanTheme,
  numberedPlan,
} from '../src/data/olympiadGuides';
import { EVENT_PHASE_LABELS, OLYMPIAD_CALENDAR_PATH, eventPhase, formatDateFr, formatDateRange, sortCalendar, todayIso } from '../src/lib/olympiadCalendar';
import { GLOSSARY_ENTRIES, OLYMPIAD_GLOSSARY_PATH, glossaryAnchor, glossaryThemes } from '../src/data/olympiadGlossary';

/** Auteur des contenus (schema.org). */
export const CONTENT_AUTHOR = 'Abdellah El Abbadi';

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  jsonLd: object[];
}

export interface RenderedPage {
  meta: PageMeta;
  body: string;
}

export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** JSON dans une balise <script> : « </ » ne doit jamais fermer la balise. */
function jsonForScript(value: object) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function fullTitle(title: string) {
  return `${title} | ${BRAND_NAME}`;
}

const publisher = {
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: BRAND_NAME,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}${BRAND_LOGO_URL}`,
};

const author = { '@type': 'Person', name: CONTENT_AUTHOR };

type Crumb = { name: string; path: string };

function breadcrumbJsonLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
}

function breadcrumbHtml(crumbs: Crumb[]) {
  const items = crumbs
    .map((crumb, index) =>
      index === crumbs.length - 1
        ? `<li aria-current="page" class="font-bold text-text-primary">${escapeHtml(crumb.name)}</li>`
        : `<li><a href="${escapeHtml(crumb.path)}" class="hover:text-primary">${escapeHtml(crumb.name)}</a></li><li aria-hidden="true">›</li>`
    )
    .join('');
  return `<nav aria-label="Fil d'Ariane" class="text-sm text-text-secondary"><ol class="flex flex-wrap items-center gap-2">${items}</ol></nav>`;
}

function sectionCrumbs(section: Section): Crumb[] {
  const crumbs: Crumb[] = [{ name: 'Accueil', path: '/' }];
  if (section.filiereId) crumbs.push({ name: getAcademicLevel(section.levelId)?.name || section.levelId, path: levelPath(section.levelId) });
  crumbs.push({ name: getSectionLabel(section), path: levelPath(section.levelId, section.filiereId) });
  return crumbs;
}

const FORMATS = [
  { key: 'pdfUrl', label: 'PDF' },
  { key: 'wordUrl', label: 'Word' },
  { key: 'latexUrl', label: 'LaTeX' },
] as const;

/** Liens Google Drive des documents, tels quels. */
function formatLinks(item: Partial<Record<'pdfUrl' | 'wordUrl' | 'latexUrl', string>>) {
  return FORMATS.filter((format) => item[format.key])
    .map((format) => `<a href="${escapeHtml(item[format.key])}" rel="noopener" class="font-bold text-primary underline">${format.label}</a>`)
    .join(' · ');
}

function page(inner: string) {
  return `<div class="container mx-auto px-4 py-10 space-y-8" data-prerendered="true">${inner}</div>`;
}

const CATEGORY_LABELS = new Map<DocumentCategory | '', string>(DOCUMENT_CATEGORY_OPTIONS.map((option) => [option.value, option.label]));
const AUDIENCE_LABELS: Record<string, string> = { eleve: 'version élève', professeur: 'version professeur' };

// ---------- Leçon ----------

export function renderLessonPage(course: Course, resources: Resource[], exercises: Exercise[]): RenderedPage {
  const section = getItemSection(course);
  const path = lessonPath(course);
  const title = lessonPageTitle(course);
  const description = lessonDescription(course);
  const keywords = (course.keywords || []).filter(Boolean);
  const level = getAcademicLevel(course.levelId);
  const filieres = getFiliereIds(course).map((id) => getAcademicFiliere(id)?.name).filter(Boolean) as string[];
  const crumbs = [...sectionCrumbs(section), { name: course.title, path }];
  const summary = getLessonSummary(course);

  const documents = getLessonDocuments(course, resources);
  const documentRows = DOCUMENT_CATEGORY_OPTIONS.flatMap((category) =>
    documents
      .filter((document) => document.category === category.value)
      .map((document) => {
        const audience = document.audience && AUDIENCE_LABELS[document.audience] ? ` (${AUDIENCE_LABELS[document.audience]})` : '';
        return `<li><strong>${escapeHtml(category.label)}</strong>${escapeHtml(audience)} – ${escapeHtml(document.title)} : ${formatLinks(document)}</li>`;
      })
  );
  const devoirs = exercises.map(
    (exercise) => `<li><a href="${escapeHtml(devoirPath(exercise))}" class="font-bold text-primary underline">${escapeHtml(exercise.title)}</a></li>`
  );

  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Leçon de mathématiques · ${escapeHtml(getSectionLabel(section))}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(course.title)}</h1>`,
      `<p class="text-text-secondary">Niveau : ${escapeHtml(level?.name || course.levelId)}${filieres.length ? ` – ${escapeHtml(filieres.join(', '))}` : ''}</p>`,
      keywords.length
        ? `<ul aria-label="Mots-clés de la leçon" class="flex flex-wrap gap-3">${keywords.map((keyword) => `<li class="px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">${escapeHtml(keyword)}</li>`).join('')}</ul>`
        : '',
      course.description ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(course.description)}</p>` : '',
      summary.text && summary.text !== course.description ? `<p class="text-text-secondary">${escapeHtml(summary.text)}</p>` : '',
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents de la leçon</h2>${
        documentRows.length ? `<ul class="space-y-2 text-text-secondary">${documentRows.join('')}</ul>` : '<p>Les documents de cette leçon seront bientôt disponibles.</p>'
      }</section>`,
      devoirs.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Devoirs</h2><ul class="space-y-2">${devoirs.join('')}</ul></section>` : '',
    ].join('')
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE_URL}${path}#lecon`,
      name: course.title,
      headline: title,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: 'fr',
      learningResourceType: 'Leçon',
      educationalLevel: getSectionLabel(section),
      about: { '@type': 'Thing', name: 'Mathématiques' },
      teaches: keywords.length ? keywords : undefined,
      keywords: ['Mathématiques', ...keywords].join(', '),
      isAccessibleForFree: true,
      author,
      publisher,
      dateModified: course.updatedAt && typeof course.updatedAt === 'string' ? course.updatedAt : undefined,
      hasPart: documents.slice(0, 30).map((document) => ({
        '@type': 'LearningResource',
        name: document.title,
        learningResourceType: CATEGORY_LABELS.get(document.category || '') || 'Document',
        url: document.pdfUrl || document.wordUrl || document.latexUrl || undefined,
      })),
    },
    breadcrumbJsonLd(crumbs),
  ];

  return { meta: { title: fullTitle(title), description, path, type: 'article', jsonLd }, body };
}

// ---------- Devoir ----------

export function renderDevoirPage(exercise: Exercise, course?: Course | null): RenderedPage {
  const section = getItemSection(exercise);
  const path = devoirPath(exercise);
  const title = devoirPageTitle(exercise);
  const description = devoirDescription(exercise);
  const crumbs = [...sectionCrumbs(section), { name: 'Devoirs', path: `/exercises?cycle=${getAcademicLevel(section.levelId)?.cycleId}&niveau=${section.levelId}` }, { name: exercise.title, path }];
  const variants = groupDevoirVariants(getDevoirDocuments(exercise));

  const rows = variants.map((variant) => {
    const parts = [
      variant.enonce ? `Énoncé : ${formatLinks(variant.enonce)}` : '',
      variant.corrige ? `Corrigé : ${formatLinks(variant.corrige)}` : '',
    ].filter(Boolean);
    return `<li><strong>${escapeHtml(variant.label)}</strong> – ${parts.join(' ; ')}</li>`;
  });

  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Devoir · ${escapeHtml(getSectionLabel(section))}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(exercise.title)}</h1>`,
      exercise.description ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(exercise.description)}</p>` : '',
      course ? `<p>Leçon associée : <a href="${escapeHtml(lessonPath(course))}" class="font-bold text-primary underline">${escapeHtml(course.title)}</a></p>` : '',
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents du devoir</h2>${
        rows.length ? `<ul class="space-y-2 text-text-secondary">${rows.join('')}</ul>` : '<p>Les documents de ce devoir seront bientôt disponibles.</p>'
      }</section>`,
    ].join('')
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: exercise.title,
      headline: title,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: 'fr',
      learningResourceType: 'Devoir corrigé',
      educationalLevel: getSectionLabel(section),
      about: { '@type': 'Thing', name: 'Mathématiques' },
      isAccessibleForFree: true,
      author,
      publisher,
    },
    breadcrumbJsonLd(crumbs),
  ];

  return { meta: { title: fullTitle(title), description, path, type: 'article', jsonLd }, body };
}

// ---------- Niveau (et filière) ----------

export function renderSectionPage(section: Section, courses: Course[], exercises: Exercise[]): RenderedPage {
  const path = levelPath(section.levelId, section.filiereId);
  const label = getSectionLabel(section);
  const inSection = <T extends { levelId?: string; filiereId?: string; filiereIds?: string[] }>(item: T) =>
    item.levelId === section.levelId &&
    (!section.filiereId || getFiliereIds(item).length === 0 || getFiliereIds(item).includes(section.filiereId));
  const lessons = sortLessons(courses.filter(inSection));
  const devoirs = exercises.filter(inSection);
  const crumbs = sectionCrumbs(section);
  const description = truncateDescription(
    `Mathématiques ${label} : ${lessons.length} leçon${lessons.length > 1 ? 's' : ''} du programme marocain avec cours, résumés, exercices corrigés et devoirs.`
  );
  const otherFilieres = section.filiereId
    ? []
    : getAcademicFilieres(section.levelId).map(
        (filiere) => `<li><a href="${escapeHtml(levelPath(section.levelId, filiere.id))}" class="font-bold text-primary underline">${escapeHtml(filiere.name)}</a></li>`
      );

  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Mathématiques – ${escapeHtml(label)}</h1>`,
      `<p class="text-text-secondary">Les leçons de ${escapeHtml(label)}, dans l’ordre du programme marocain.</p></header>`,
      otherFilieres.length ? `<section><h2 class="text-xl font-bold">Filières</h2><ul class="flex flex-wrap gap-3">${otherFilieres.join('')}</ul></section>` : '',
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Leçons</h2><ol class="space-y-2">${lessons
        .map(
          (course) =>
            `<li><a href="${escapeHtml(lessonPath(course))}" class="font-bold text-primary underline">${escapeHtml(course.title)}</a>${
              getLessonSummary(course).text ? ` – ${escapeHtml(getLessonSummary(course).text)}` : ''
            }</li>`
        )
        .join('')}</ol></section>`,
      devoirs.length
        ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Devoirs</h2><ul class="space-y-2">${devoirs
            .map((exercise) => `<li><a href="${escapeHtml(devoirPath(exercise))}" class="font-bold text-primary underline">${escapeHtml(exercise.title)}</a></li>`)
            .join('')}</ul></section>`
        : '',
    ].join('')
  );

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Mathématiques – ${label}`,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: 'fr',
      educationalLevel: label,
      about: { '@type': 'Thing', name: 'Mathématiques' },
      publisher,
      hasPart: lessons.map((course) => ({ '@type': 'LearningResource', name: course.title, url: `${SITE_URL}${lessonPath(course)}` })),
    },
    breadcrumbJsonLd(crumbs),
  ];

  return { meta: { title: fullTitle(`Mathématiques ${label}`), description, path, jsonLd }, body };
}

// ---------- Examens nationaux, Olympiades, Concours ----------

export function renderExamsPage(category: ExamCategory, exams: Exam[]): RenderedPage {
  const config = EXAM_CATEGORIES[category];
  const list = exams.filter((exam) => isExamInCategory(exam, category)).sort((left, right) => (right.year || 0) - (left.year || 0));
  const crumbs = [
    { name: 'Accueil', path: '/' },
    ...(category === 'olympiade' ? [{ name: 'Olympiades', path: OLYMPIADS_PATH }] : []),
    { name: config.label, path: config.publicPath },
  ];
  const description = truncateDescription(config.seoDescription || config.description);

  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">${escapeHtml(config.label)}</h1>`,
      `<p class="text-text-secondary">${escapeHtml(config.description)}</p></header>`,
      list.length
        ? `<ul class="space-y-2">${list
            .map(
              (exam) =>
                `<li><strong>${escapeHtml(exam.title)}</strong>${exam.year ? ` (${escapeHtml(exam.year)})` : ''}${
                  getAcademicLevel(exam.levelId) ? ` – ${escapeHtml(getAcademicLevel(exam.levelId)!.name)}` : ''
                } : ${getExamDocuments(exam)
                  .map((document) => `${escapeHtml(document.label)} (${formatLinks(document)})`)
                  .join(' ; ')}</li>`
            )
            .join('')}</ul>`
        : `<p>${escapeHtml(config.emptyMessage)}</p>`,
    ].join('')
  );

  return {
    meta: { title: fullTitle(config.label), description, path: config.publicPath, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body,
  };
}

// ---------- Olympiades : accueil ----------

export function renderOlympiadHomePage(themes: OlympiadTheme[]): RenderedPage {
  const crumbs = [{ name: 'Accueil', path: '/' }, { name: 'Olympiades', path: OLYMPIADS_PATH }];
  const sorted = sortOlympiadThemes(themes);
  const levels = OLYMPIAD_LEVELS.map((level) => {
    const list = sorted.filter((theme) => theme.levelId === level.id);
    const competitions = level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(', ');
    return `<section class="space-y-2"><h2 class="text-2xl font-bold text-text-primary"><a href="${escapeHtml(olympiadLevelPath(level.id))}">${escapeHtml(level.name)} – ${escapeHtml(level.tagline)}</a></h2><p class="text-text-secondary">${escapeHtml(level.classes)} · ${escapeHtml(competitions)}</p>${
      list.length
        ? `<ul class="list-disc pl-6">${list.map((theme) => `<li><a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a></li>`).join('')}</ul>`
        : ''
    }</section>`;
  }).join('');
  const description =
    'Préparer les olympiades de mathématiques du collège à l’université : MMC Junior, olympiades nationales, PAMO, IMO, IMC. Fiches méthode, exercices avec indications et corrigés.';

  return {
    meta: { title: fullTitle('Olympiades de mathématiques'), description: truncateDescription(description), path: OLYMPIADS_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        '<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Olympiades de mathématiques</h1>',
        `<p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        levels,
        `<p><a href="/olympiades/annales" class="font-bold text-primary underline">Annales des olympiades</a></p>`,
      ].join('')
    ),
  };
}

// ---------- Olympiades : niveau, thème, série ----------

function olympiadLevelCrumbs(levelId: string): Crumb[] {
  const level = getOlympiadLevel(levelId);
  return [
    { name: 'Accueil', path: '/' },
    { name: 'Olympiades', path: OLYMPIADS_PATH },
    { name: level?.name || levelId, path: olympiadLevelPath(levelId) },
  ];
}

function olympiadThemeCrumbs(theme: OlympiadTheme): Crumb[] {
  return [...olympiadLevelCrumbs(theme.levelId), { name: theme.title, path: olympiadThemePath(theme) }];
}

/** /olympiades/beta (et /olympiades/beta/combinatoire, même page) : les thèmes publiés, domaine par domaine. */
export function renderOlympiadLevelPage(levelId: OlympiadLevelId, themes: OlympiadTheme[]): RenderedPage {
  const level = getOlympiadLevel(levelId)!;
  const path = olympiadLevelPath(level.id);
  const crumbs = olympiadLevelCrumbs(level.id);
  const sorted = sortOlympiadThemes(themes.filter((theme) => theme.levelId === level.id));
  const domains = level.domains
    .map((domain) => {
      const list = sorted.filter((theme) => theme.domain === domain);
      return `<section class="space-y-2"><h2 class="text-2xl font-bold text-text-primary">${escapeHtml(OLYMPIAD_DOMAINS[domain].label)}</h2><p class="text-text-secondary">${escapeHtml(OLYMPIAD_DOMAINS[domain].description)}</p>${
        list.length
          ? `<ol class="list-decimal pl-6">${list.map((theme) => `<li><a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a>${theme.keywords?.length ? ` – ${escapeHtml(theme.keywords.join(', '))}` : ''}</li>`).join('')}</ol>`
          : '<p>Les thèmes de ce domaine arrivent bientôt.</p>'
      }</section>`;
    })
    .join('');
  const competitions = level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(', ');
  const description = `Préparer les olympiades de mathématiques, niveau ${level.name} (${level.classes}) : algèbre, arithmétique, combinatoire et géométrie, thème par thème.`;

  return {
    meta: { title: fullTitle(`Olympiades – niveau ${level.name} (${level.classes})`), description: truncateDescription(description), path, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">${escapeHtml(level.name)} — ${escapeHtml(level.tagline)}</h1>`,
        `<p class="text-text-secondary"><strong>${escapeHtml(level.classes)}</strong> · Compétitions : ${escapeHtml(competitions)}</p></header>`,
        domains,
      ].join('')
    ),
  };
}

/** Page d'un thème : présentation, documents (versions élève), séries d'exercices, jeux QCM. */
export function renderOlympiadThemePage(theme: OlympiadTheme, exercises: OlympiadExercise[], resources: Resource[]): RenderedPage {
  const level = getOlympiadLevel(theme.levelId)!;
  const path = olympiadThemePath(theme);
  const crumbs = olympiadThemeCrumbs(theme);
  const keywords = theme.keywords || [];
  const domain = OLYMPIAD_DOMAINS[theme.domain]?.label || theme.domain;
  const title = `${theme.title} – Olympiades ${level.name}`;
  const description = truncateDescription(
    `${theme.title} (olympiades, niveau ${level.name}, ${domain}) : fiche méthode, exercices avec indications et corrections${keywords.length ? ` – ${keywords.join(', ')}` : ''}.`
  );

  // Les versions professeur restent hors de la page publique pré-rendue.
  const documents = resources.filter((resource) => resource.type !== 'quiz' && resource.audience !== 'professeur');
  const documentRows = OLYMPIAD_DOCUMENT_TYPE_ORDER.flatMap((type) =>
    documents
      .filter((resource) => (resource.seriesType || 'fiche-methode') === type)
      .map((resource) => {
        const links = formatLinks(resource);
        return links ? `<li><strong>${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].label)}</strong> – ${escapeHtml(resource.title)} : ${links}</li>` : '';
      })
  ).filter(Boolean);
  const series = OLYMPIAD_SERIES_TYPE_ORDER.map((type) => {
    const count = exercises.filter((exercise) => exercise.seriesType === type).length;
    return count
      ? `<li><a href="${escapeHtml(olympiadSeriesPath(theme, type))}" class="font-bold text-primary underline">${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].label)}</a> (${count}) – ${escapeHtml(OLYMPIAD_DOCUMENT_TYPES[type].description)}</li>`
      : '';
  }).filter(Boolean);
  const quizzes = resources
    .filter((resource) => resource.type === 'quiz')
    .map((resource) => `<li><a href="${escapeHtml(olympiadQuizPath(theme, resource.id))}" class="text-primary underline">${escapeHtml(resource.title)}</a></li>`);
  const competitions = (theme.competitions || []).map((competition) => OLYMPIAD_COMPETITIONS[competition]).filter(Boolean);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      '@id': `${SITE_URL}${path}#theme`,
      name: theme.title,
      alternateName: theme.titleAr || undefined,
      description,
      url: `${SITE_URL}${path}`,
      inLanguage: 'fr',
      learningResourceType: 'Thème d’olympiade',
      educationalLevel: `${level.name} (${level.classes})`,
      about: { '@type': 'Thing', name: `Mathématiques – ${domain}` },
      teaches: keywords.length ? keywords : undefined,
      isAccessibleForFree: true,
      author,
      publisher,
    },
    breadcrumbJsonLd(crumbs),
  ];

  const body = page(
    [
      breadcrumbHtml(crumbs),
      `<header class="space-y-4"><p class="text-xs font-bold uppercase tracking-widest text-secondary">Olympiades · ${escapeHtml(level.name)} · ${escapeHtml(domain)}</p>`,
      `<h1 class="text-4xl md:text-5xl font-bold text-text-primary leading-tight">${escapeHtml(theme.title)}</h1>`,
      theme.titleAr ? `<p lang="ar" dir="rtl" class="text-2xl font-bold text-text-secondary">${escapeHtml(theme.titleAr)}</p>` : '',
      `<p class="text-text-secondary">Difficulté : ${escapeHtml(starsLabel(theme.stars))}${theme.sessions ? ` · ${theme.sessions} séance${theme.sessions > 1 ? 's' : ''}` : ''}${competitions.length ? ` · Compétitions : ${escapeHtml(competitions.join(', '))}` : ''}</p>`,
      keywords.length
        ? `<ul aria-label="Mots-clés du thème" class="flex flex-wrap gap-3">${keywords.map((keyword) => `<li class="px-3 py-1 bg-surface-strong text-text-secondary rounded-full text-xs font-bold">${escapeHtml(keyword)}</li>`).join('')}</ul>`
        : '',
      theme.summary ? `<p class="text-text-secondary leading-relaxed">${escapeHtml(theme.summary)}</p>` : '',
      `</header>`,
      `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Documents du thème</h2>${
        documentRows.length ? `<ul class="space-y-2 text-text-secondary">${documentRows.join('')}</ul>` : '<p>Les documents de ce thème seront bientôt disponibles.</p>'
      }</section>`,
      series.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">Exercices en ligne</h2><ul class="space-y-2">${series.join('')}</ul></section>` : '',
      quizzes.length ? `<section class="space-y-3"><h2 class="text-2xl font-bold text-text-primary">S’entraîner</h2><ul class="space-y-2">${quizzes.join('')}</ul></section>` : '',
    ].join('')
  );

  return { meta: { title: fullTitle(title), description, path, type: 'article', jsonLd }, body };
}

/** Figures du site (Markdown « ![texte](/olympiades/figures/x.svg) », déjà échappé) : en vraie image. */
function withFigures(escaped: string) {
  return escaped.replace(/!\[([^\]]*)\]\((\/olympiades\/figures\/[a-z0-9-]+\.svg)\)/g, (_match, alt: string, src: string) => `<img src="${src}" alt="${alt}" loading="lazy" class="my-3">`);
}

/** Série d'exercices d'un thème : les énoncés seulement (indications et corrections restent à ouvrir dans la page). */
export function renderOlympiadSeriesPage(theme: OlympiadTheme, seriesType: OlympiadSeriesType, exercises: OlympiadExercise[]): RenderedPage {
  const level = getOlympiadLevel(theme.levelId)!;
  const info = OLYMPIAD_DOCUMENT_TYPES[seriesType];
  const path = olympiadSeriesPath(theme, seriesType);
  const crumbs = [...olympiadThemeCrumbs(theme), { name: info.label, path }];
  const list = exercises
    .filter((exercise) => exercise.seriesType === seriesType)
    .sort((left, right) => (left.order || 0) - (right.order || 0));
  const label = seriesType === 'ardoise' ? 'Question' : 'Exercice';
  const items = list
    .map(
      (exercise, index) =>
        `<li class="space-y-1"><h2 class="text-lg font-bold text-text-primary">${label} ${index + 1}${exercise.title ? ` — ${escapeHtml(exercise.title)}` : ''}</h2><p class="text-text-secondary whitespace-pre-line">${withFigures(escapeHtml(exercise.statement))}</p></li>`
    )
    .join('');
  const description = `${info.label} sur « ${theme.title} » (olympiades, niveau ${level.name}) : énoncés, indications et corrections.`;

  return {
    meta: { title: fullTitle(`${info.label} – ${theme.title} – Olympiades ${level.name}`), description: truncateDescription(description), path, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-2"><h1 class="text-3xl md:text-4xl font-bold text-text-primary">${escapeHtml(info.label)}</h1><p class="text-text-secondary">${escapeHtml(theme.title)} · ${escapeHtml(level.name)} — ${escapeHtml(info.description)}</p></header>`,
        list.length ? `<ol class="space-y-6">${items}</ol>` : '<p>Les exercices de cette série arrivent bientôt.</p>',
        `<p><a href="${escapeHtml(olympiadThemePath(theme))}" class="font-bold text-primary underline">Retour au thème « ${escapeHtml(theme.title)} »</a></p>`,
      ].join('')
    ),
  };
}

/** /olympiades/enseignants : guide du club, plans de séances (thèmes en ligne liés), déroulé, inscriptions. */
export function renderOlympiadTeachersPage(themes: OlympiadTheme[]): RenderedPage {
  const crumbs = [{ name: 'Accueil', path: '/' }, { name: 'Olympiades', path: OLYMPIADS_PATH }, { name: 'Enseignants', path: OLYMPIAD_TEACHERS_PATH }];
  const list = (items: string[]) => `<ul class="list-disc pl-6">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
  const club = CLUB_GUIDE.map((part) => `<h3 class="font-bold">${escapeHtml(part.title)}</h3>${list(part.points)}`).join('');
  const plans = PLAN_LEVEL_IDS.map((levelId) => {
    const level = getOlympiadLevel(levelId);
    const months = numberedPlan(levelId)
      .map((month) => {
        const sessions = month.sessions
          .map(({ number, session }) => {
            let label = session.label || '';
            if (session.mockTest) label = `Test blanc n°${session.mockTest}`;
            if (session.theme) {
              const theme = findPlanTheme(themes, levelId, session);
              const name = `${session.theme.title} (${OLYMPIAD_DOMAINS[session.theme.domain].label})`;
              return `<li>S${number} – ${theme ? `<a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(name)}</a>` : escapeHtml(name)}</li>`;
            }
            return `<li>S${number} – ${escapeHtml(label)}</li>`;
          })
          .join('');
        return `<h4 class="font-bold">${escapeHtml(month.month)}</h4><ul class="pl-6">${sessions}</ul>`;
      })
      .join('');
    return `<h3 class="text-xl font-bold">${escapeHtml(level?.name || levelId)} (${escapeHtml(level?.classes || '')})</h3>${months}`;
  }).join('');
  const flow = SESSION_FLOW.map((step) => `<li>${step.minutes} min – ${escapeHtml(step.activity)} (${escapeHtml(step.seriesLabel)})</li>`).join('');
  const description = 'Animer un club olympiade de mathématiques : organisation, plan de 30 séances pour Gamma, Bêta et Alpha, déroulé d’une séance de 90 minutes, fiches professeur.';

  return {
    meta: { title: fullTitle('Espace enseignants – Olympiades de mathématiques'), description: truncateDescription(description), path: OLYMPIAD_TEACHERS_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Espace enseignants</h1><p class="text-text-secondary">${escapeHtml(TEACHERS_INTRO)}</p></header>`,
        `<section><h2 class="text-2xl font-bold">1. Monter un club olympiade</h2>${club}</section>`,
        `<section><h2 class="text-2xl font-bold">2. Plan de 30 séances</h2>${plans}</section>`,
        `<section><h2 class="text-2xl font-bold">3. Déroulé type d’une séance (90 min)</h2><ul class="pl-6">${flow}</ul></section>`,
        `<section><h2 class="text-2xl font-bold">4. Préparer les inscriptions</h2>${list(REGISTRATION_TIPS)}</section>`,
        `<p><a href="${OLYMPIAD_PARENTS_PATH}" class="font-bold text-primary underline">Espace parents</a></p>`,
      ].join('')
    ),
  };
}

/** /olympiades/parents : les cinq questions, en français puis en arabe. */
export function renderOlympiadParentsPage(): RenderedPage {
  const crumbs = [{ name: 'Accueil', path: '/' }, { name: 'Olympiades', path: OLYMPIADS_PATH }, { name: 'Parents', path: OLYMPIAD_PARENTS_PATH }];
  const faq = (lang: 'fr' | 'ar') =>
    PARENTS_FAQ.map((item, index) => {
      const question = lang === 'fr' ? item.question : item.questionAr;
      const answer = lang === 'fr' ? item.answer : item.answerAr;
      return `<h2 class="text-xl font-bold">${index + 1}. ${escapeHtml(question)}</h2>${answer.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join('')}`;
    }).join('');
  const description = 'Olympiades de mathématiques : c’est quoi, pour qui, comment s’inscrire, comment aider son enfant à la maison et ce qu’il y gagne. En français et en arabe.';
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: PARENTS_FAQ.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer.join(' ') } })),
  };

  return {
    meta: { title: fullTitle('Espace parents – Olympiades de mathématiques'), description: truncateDescription(description), path: OLYMPIAD_PARENTS_PATH, jsonLd: [breadcrumbJsonLd(crumbs), faqJsonLd] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Espace parents</h1><p class="text-text-secondary">${escapeHtml(PARENTS_INTRO.fr)}</p></header>`,
        `<section class="space-y-3">${faq('fr')}</section>`,
        `<section lang="ar" dir="rtl" class="space-y-3"><p>${escapeHtml(PARENTS_INTRO.ar)}</p>${faq('ar')}</section>`,
        `<p><a href="${OLYMPIAD_TEACHERS_PATH}" class="font-bold text-primary underline">Espace enseignants</a></p>`,
      ].join('')
    ),
  };
}

/** /olympiades/glossaire : les entrées (le LaTeX reste en texte, KaTeX l'affiche côté navigateur). */
export function renderOlympiadGlossaryPage(themes: OlympiadTheme[]): RenderedPage {
  const crumbs = [{ name: 'Accueil', path: '/' }, { name: 'Olympiades', path: OLYMPIADS_PATH }, { name: 'Glossaire', path: OLYMPIAD_GLOSSARY_PATH }];
  const entries = GLOSSARY_ENTRIES.map((entry) => {
    const linked = glossaryThemes(entry, themes)
      .map((theme) => `<a href="${escapeHtml(olympiadThemePath(theme))}" class="text-primary underline">${escapeHtml(theme.title)}</a>`)
      .join(' · ');
    return `<dt id="${glossaryAnchor(entry)}" class="text-xl font-bold">${escapeHtml(entry.term)} <span lang="ar" dir="rtl">${escapeHtml(entry.termAr)}</span></dt><dd><p>${escapeHtml(entry.definition)}</p><p>Exemple : ${escapeHtml(entry.example)}</p>${linked ? `<p>À travailler : ${linked}</p>` : ''}</dd>`;
  }).join('');
  const description = 'Les techniques des olympiades de mathématiques en français et en arabe : récurrence, absurde, invariants, principe des tiroirs, IAG, Cauchy-Schwarz, congruences, Fermat, chasse aux angles…';
  const termsJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Glossaire des olympiades de mathématiques',
    hasDefinedTerm: GLOSSARY_ENTRIES.map((entry) => ({ '@type': 'DefinedTerm', name: entry.term, alternateName: entry.termAr, url: `${SITE_URL}${OLYMPIAD_GLOSSARY_PATH}#${glossaryAnchor(entry)}` })),
  };

  return {
    meta: { title: fullTitle('Glossaire des olympiades de mathématiques'), description: truncateDescription(description), path: OLYMPIAD_GLOSSARY_PATH, jsonLd: [breadcrumbJsonLd(crumbs), termsJsonLd] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Glossaire</h1><p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        `<dl class="space-y-4">${entries}</dl>`,
      ].join('')
    ),
  };
}

/** /olympiades/calendrier : échéances à venir puis passées, avec les liens officiels. */
export function renderOlympiadCalendarPage(events: CompetitionEvent[], today = todayIso()): RenderedPage {
  const crumbs = [{ name: 'Accueil', path: '/' }, { name: 'Olympiades', path: OLYMPIADS_PATH }, { name: 'Calendrier', path: OLYMPIAD_CALENDAR_PATH }];
  const { upcoming, past } = sortCalendar(events, today);
  const item = (event: CompetitionEvent) => {
    const registration = event.registrationEnd ? ` · inscriptions jusqu’au ${escapeHtml(formatDateFr(event.registrationEnd))}` : '';
    const link = event.officialUrl ? ` · <a href="${escapeHtml(event.officialUrl)}" rel="noopener" class="text-primary underline">site officiel</a>` : '';
    const levels = event.levels.map((levelId) => getOlympiadLevel(levelId)?.name || levelId).join(', ');
    return `<li><strong>${escapeHtml(OLYMPIAD_COMPETITIONS[event.competition])} – ${escapeHtml(event.title)}</strong> (${escapeHtml(levels)}) : ${escapeHtml(formatDateRange(event.examDate, event.examEndDate))}${event.location ? ` · ${escapeHtml(event.location)}` : ''}${registration} · ${escapeHtml(EVENT_PHASE_LABELS[eventPhase(event, today)])}${link}</li>`;
  };
  const description = 'Dates des olympiades de mathématiques : inscriptions, épreuves, lieux et liens officiels, du collège à l’université (MMC, olympiades nationales, PAMO, IMO, IMC).';

  return {
    meta: { title: fullTitle('Calendrier des olympiades de mathématiques'), description: truncateDescription(description), path: OLYMPIAD_CALENDAR_PATH, jsonLd: [breadcrumbJsonLd(crumbs)] },
    body: page(
      [
        breadcrumbHtml(crumbs),
        `<header class="space-y-4"><h1 class="text-4xl md:text-5xl font-bold text-text-primary">Calendrier</h1><p class="text-text-secondary">${escapeHtml(description)}</p></header>`,
        `<section><h2 class="text-2xl font-bold">À venir</h2>${upcoming.length ? `<ul class="list-disc pl-6">${upcoming.map(item).join('')}</ul>` : '<p>Les dates de la prochaine édition seront publiées dès qu’elles seront connues.</p>'}</section>`,
        past.length ? `<section><h2 class="text-2xl font-bold">Passé</h2><ul class="list-disc pl-6">${past.map(item).join('')}</ul></section>` : '',
      ].join('')
    ),
  };
}

// ---------- Assemblage avec index.html ----------

function upsertMeta(html: string, pattern: RegExp, tag: string) {
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace('</head>', `    ${tag}\n  </head>`);
}

/**
 * Place les balises de la page dans le <head> d'index.html et le contenu visible dans #root.
 * Les balises portent data-prerender="<adresse>" : le composant SEO retire celles que React réécrit.
 */
export function buildHtml(indexHtml: string, rendered: RenderedPage) {
  const { meta } = rendered;
  const url = `${SITE_URL}${meta.path}`;
  const image = `${SITE_URL}${BRAND_LOGO_URL}`;
  let html = indexHtml.replace(/<html[^>]*>/, '<html lang="fr">');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  const mark = `data-prerender="${escapeHtml(meta.path)}"`;
  html = upsertMeta(
    html,
    /<meta\b[^>]*name="description"[^>]*\/>/,
    `<meta name="description" content="${escapeHtml(meta.description)}" ${mark} />`
  );
  const tags = [
    `<link rel="canonical" href="${escapeHtml(url)}" ${mark} />`,
    `<meta property="og:type" content="${meta.type || 'website'}" ${mark} />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" ${mark} />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" ${mark} />`,
    `<meta property="og:url" content="${escapeHtml(url)}" ${mark} />`,
    `<meta property="og:image" content="${escapeHtml(image)}" ${mark} />`,
    `<meta property="og:locale" content="fr_MA" ${mark} />`,
    `<meta name="twitter:card" content="summary" ${mark} />`,
    ...meta.jsonLd.map((item) => `<script type="application/ld+json" ${mark}>${jsonForScript(item)}</script>`),
  ];
  html = html.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
  html = html.replace('<div id="root"></div>', () => `<div id="root">${rendered.body}</div>`);
  return html;
}
