/**
 * Adresses lisibles du site (référencement Google) :
 *   /tronc-commun                          page du niveau
 *   /2eme-bac-sm                           page du niveau, filière SM
 *   /tronc-commun/arithmetique-dans-n      leçon
 *   /2eme-bac-sm/devoirs/devoir-1-semestre-1   devoir
 *
 * Ce fichier n'utilise ni le navigateur ni Firebase : il sert aussi à la fonction serveur
 * Vercel (api/) qui renvoie le HTML déjà rempli à Google.
 */
import type { Course, Exercise } from '../admin/types';
import { getAcademicFilieres, getAcademicLevel, getAcademicLevels } from '../data/academicConfig';

export const LEVEL_SLUGS: Record<string, string> = {
  '1apic': '1ere-annee-college',
  '2apic': '2eme-annee-college',
  '3apic': '3eme-annee-college',
  tc: 'tronc-commun',
  '1bac': '1ere-bac',
  '2bac': '2eme-bac',
};

export const FILIERE_SLUGS: Record<string, string> = {
  sm: 'sm',
  'sc-exp': 'se',
  lsh: 'lsh',
  sp: 'pc-svt',
  eco: 'eco',
};

export interface Section {
  levelId: string;
  /** '' = tout le niveau. */
  filiereId: string;
}

type AcademicItem = { levelId?: string; filiereId?: string; filiereIds?: string[]; title?: string };

/** « Arithmétique dans ℕ » → « arithmetique-dans-n ». */
export function slugify(text: string) {
  return (text || '')
    .replace(/ℕ/g, 'N')
    .replace(/ℤ/g, 'Z')
    .replace(/ℚ/g, 'Q')
    .replace(/ℝ/g, 'R')
    .replace(/[œŒ]/g, 'oe')
    .replace(/[æÆ]/g, 'ae')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/n°\s*/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function sectionSlug(levelId: string, filiereId = '') {
  const level = LEVEL_SLUGS[levelId];
  if (!level) return '';
  return filiereId && FILIERE_SLUGS[filiereId] ? `${level}-${FILIERE_SLUGS[filiereId]}` : level;
}

/** Toutes les sections connues (niveau seul, puis niveau + filière). */
export function getAllSections(): Section[] {
  return getAcademicLevels().flatMap((level) => [
    { levelId: level.id, filiereId: '' },
    ...getAcademicFilieres(level.id).map((filiere) => ({ levelId: level.id, filiereId: filiere.id })),
  ]).filter((section) => sectionSlug(section.levelId, section.filiereId));
}

export function parseSectionSlug(slug?: string | null): Section | null {
  if (!slug) return null;
  return getAllSections().find((section) => sectionSlug(section.levelId, section.filiereId) === slug) || null;
}

/** Filière principale d'une leçon ou d'un devoir (la première dans l'ordre du programme). */
export function getPrimaryFiliere(item: AcademicItem) {
  const ids = [...(item.filiereIds || []), item.filiereId || ''].filter(Boolean);
  const filieres = getAcademicFilieres(item.levelId || '');
  return filieres.find((filiere) => ids.includes(filiere.id))?.id || '';
}

export function getItemSection(item: AcademicItem): Section {
  return { levelId: item.levelId || '', filiereId: getPrimaryFiliere(item) };
}

export function levelPath(levelId: string, filiereId = '') {
  const slug = sectionSlug(levelId, filiereId);
  return slug ? `/${slug}` : '/curriculum';
}

export function lessonPath(course: Pick<Course, 'title' | 'levelId' | 'filiereId' | 'filiereIds'>) {
  const section = getItemSection(course);
  const slug = sectionSlug(section.levelId, section.filiereId);
  return slug ? `/${slug}/${slugify(course.title)}` : '/curriculum';
}

export function devoirPath(exercise: Pick<Exercise, 'title' | 'levelId' | 'filiereId' | 'filiereIds'>) {
  const section = getItemSection(exercise);
  const slug = sectionSlug(section.levelId, section.filiereId);
  return slug ? `/${slug}/devoirs/${slugify(exercise.title)}` : '/exercises';
}

function inSection(item: AcademicItem, section: Section) {
  if (item.levelId !== section.levelId) return false;
  if (!section.filiereId) return true;
  const ids = [...(item.filiereIds || []), item.filiereId || ''].filter(Boolean);
  return ids.length === 0 || ids.includes(section.filiereId);
}

/** Retrouve l'élément d'une adresse (leçon ou devoir), en préférant celui dont c'est l'adresse principale. */
export function findBySlug<T extends AcademicItem>(items: T[], sectionSlugValue: string, slug: string): T | null {
  const section = parseSectionSlug(sectionSlugValue);
  if (!section) return null;
  const matches = items.filter((item) => inSection(item, section) && slugify(item.title || '') === slug);
  const primary = matches.find((item) => getPrimaryFiliere(item) === section.filiereId);
  return primary || matches[0] || null;
}

/** Coupe un texte à 150 caractères au plus, sur un mot entier. */
export function truncateDescription(text: string, max = 150) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 40)).replace(/[\s,;:–-]+$/, '')}…`;
}

/** « Arithmétique dans ℕ – Tronc commun » (le site ajoute « | Abadi Maths »). */
export function lessonPageTitle(course: Pick<Course, 'title' | 'levelId' | 'filiereId' | 'filiereIds'>) {
  return `${course.title} – ${getSectionLabel(getItemSection(course))}`;
}

/** Une phrase de 150 caractères au plus qui résume la leçon. */
export function lessonDescription(course: Pick<Course, 'title' | 'levelId' | 'filiereId' | 'filiereIds' | 'keywords'>) {
  const keywords = (course.keywords || []).filter(Boolean);
  return truncateDescription(
    `${course.title} (${getSectionLabel(getItemSection(course))}) : cours, résumé et exercices corrigés${
      keywords.length ? ` – ${keywords.join(', ')}` : ''
    }.`
  );
}

export function devoirPageTitle(exercise: Pick<Exercise, 'title' | 'levelId' | 'filiereId' | 'filiereIds'>) {
  return `${exercise.title} – ${getSectionLabel(getItemSection(exercise))}`;
}

export function devoirDescription(exercise: Pick<Exercise, 'title' | 'levelId' | 'filiereId' | 'filiereIds'>) {
  return truncateDescription(
    `${exercise.title} (${getSectionLabel(getItemSection(exercise))}) : énoncé et corrigé détaillé en PDF, Word et LaTeX.`
  );
}

export function getSectionLabel(section: Section) {
  const level = getAcademicLevel(section.levelId);
  const filiere = getAcademicFilieres(section.levelId).find((item) => item.id === section.filiereId);
  return [level?.name || section.levelId, filiere?.shortName || filiere?.name].filter(Boolean).join(' ');
}
