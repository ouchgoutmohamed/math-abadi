/**
 * Partie « Olympiades » : référentiels fixes (niveaux, domaines, types d'exercices, compétitions)
 * et adresses des pages. Comme academicConfig.ts, ce fichier ne dépend ni du navigateur ni de
 * Firebase : il sert aussi aux fonctions serveur (sitemap).
 *
 *   /olympiades                                              accueil
 *   /olympiades/beta                                         niveau
 *   /olympiades/beta/combinatoire/principe-des-tiroirs        thème
 *   /olympiades/beta/combinatoire/principe-des-tiroirs/entrainement   série en ligne
 *   /olympiades/annales                                      sujets réels (examens « olympiade »)
 *   /olympiades/tests-blancs[/beta/1]                         tests blancs chronométrés
 */
import { slugify } from '../lib/seoRoutes';

export type OlympiadLevelId = 'gamma' | 'beta' | 'alpha' | 'elite' | 'universite';
export type OlympiadDomain = 'algebre' | 'arithmetique' | 'combinatoire' | 'geometrie' | 'analyse';
export type OlympiadSeriesType =
  | 'bon-depart'
  | 'ardoise'
  | 'chasse-erreurs'
  | 'entrainement'
  | 'plus-loin'
  | 'defi'
  | 'test-blanc'
  | 'annale';
/** Documents d'un thème : la fiche méthode, les séries, le guide de séance (professeur). */
export type OlympiadDocumentType = 'fiche-methode' | OlympiadSeriesType | 'guide-seance';
/** Les 4 fichiers d'une série. */
export type OlympiadFileVariant = 'enonces' | 'enonces-indications' | 'corrige-eleve' | 'corrige-prof';
export type OlympiadStars = 1 | 2 | 3 | 4;
export type OlympiadCompetition =
  | 'mmc-junior'
  | 'mmc-senior'
  | 'ministere-regional'
  | 'ministere-national'
  | 'pamo'
  | 'amo'
  | 'ofm'
  | 'imo'
  | 'imc';

export interface OlympiadLevel {
  id: OlympiadLevelId;
  name: string;
  nameAr: string;
  /** « Débutants » */
  tagline: string;
  /** « 1AC, 2AC » */
  classes: string;
  competitions: OlympiadCompetition[];
  domains: OlympiadDomain[];
  /** Classes Tailwind de la couleur du niveau (même couleur partout). */
  color: { solid: string; soft: string; text: string; border: string; bar: string };
  order: number;
}

const BASE_DOMAINS: OlympiadDomain[] = ['algebre', 'arithmetique', 'combinatoire', 'geometrie'];

export const OLYMPIAD_LEVELS: OlympiadLevel[] = [
  {
    id: 'gamma',
    name: 'Gamma',
    nameAr: 'غاما',
    tagline: 'Débutants',
    classes: '1AC, 2AC',
    competitions: ['mmc-junior', 'ministere-regional'],
    domains: BASE_DOMAINS,
    color: { solid: 'bg-emerald-600', soft: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-500', bar: 'bg-emerald-500' },
    order: 1,
  },
  {
    id: 'beta',
    name: 'Bêta',
    nameAr: 'بيتا',
    tagline: 'Intermédiaires',
    classes: '3AC, TC',
    competitions: ['mmc-junior', 'ministere-regional', 'ministere-national'],
    domains: BASE_DOMAINS,
    color: { solid: 'bg-blue-600', soft: 'bg-blue-50 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-500', bar: 'bg-blue-500' },
    order: 2,
  },
  {
    id: 'alpha',
    name: 'Alpha',
    nameAr: 'ألفا',
    tagline: 'Lycée',
    classes: '1BAC, 2BAC',
    competitions: ['mmc-junior', 'ministere-national'],
    domains: BASE_DOMAINS,
    color: { solid: 'bg-violet-600', soft: 'bg-violet-50 dark:bg-violet-950/40', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-500', bar: 'bg-violet-500' },
    order: 3,
  },
  {
    id: 'elite',
    name: 'Élite',
    nameAr: 'النخبة',
    tagline: 'Préparation internationale',
    classes: 'PAMO, AMO, OFM, IMO',
    competitions: ['pamo', 'amo', 'ofm', 'imo'],
    domains: BASE_DOMAINS,
    color: { solid: 'bg-amber-600', soft: 'bg-amber-50 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-500', bar: 'bg-amber-500' },
    order: 4,
  },
  {
    id: 'universite',
    name: 'Université',
    nameAr: 'الجامعة',
    tagline: 'MMC Senior, IMC',
    classes: 'CPGE, licence, écoles',
    competitions: ['mmc-senior', 'imc'],
    domains: ['algebre', 'analyse', 'arithmetique', 'combinatoire', 'geometrie'],
    color: { solid: 'bg-slate-600', soft: 'bg-slate-100 dark:bg-slate-900/60', text: 'text-slate-700 dark:text-slate-300', border: 'border-slate-500', bar: 'bg-slate-500' },
    order: 5,
  },
];

export const OLYMPIAD_DOMAINS: Record<OlympiadDomain, { label: string; labelAr: string; description: string }> = {
  algebre: { label: 'Algèbre', labelAr: 'الجبر', description: 'Inégalités, équations, polynômes, suites' },
  arithmetique: { label: 'Arithmétique', labelAr: 'الحسابيات', description: 'Divisibilité, congruences, nombres premiers, équations diophantiennes' },
  combinatoire: { label: 'Combinatoire', labelAr: 'التوفيقيات', description: 'Dénombrement, principe des tiroirs, invariants, récurrence, jeux' },
  geometrie: { label: 'Géométrie', labelAr: 'الهندسة', description: 'Angles, triangles, cercles, transformations, longueurs et aires' },
  analyse: { label: 'Analyse', labelAr: 'التحليل', description: 'Suites, fonctions, intégrales, séries' },
};

export interface OlympiadSeriesInfo {
  label: string;
  labelAr: string;
  /** Phrase courte affichée sous le titre. */
  description: string;
  /** Classes Tailwind (pastille et icône) : même code dans tous les niveaux. */
  className: string;
}

/** Ordre d'affichage = ordre de progression. */
export const OLYMPIAD_DOCUMENT_TYPES: Record<OlympiadDocumentType, OlympiadSeriesInfo> = {
  'fiche-methode': { label: 'Fiche méthode', labelAr: 'بطاقة منهجية', description: 'Idées clés et exemples résolus', className: 'bg-info-soft text-info' },
  'bon-depart': { label: 'Pour un bon départ', labelAr: 'انطلاقة جيدة', description: 'Exercices courts pour entrer dans le thème', className: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300' },
  ardoise: { label: 'Ardoise', labelAr: 'السبورة الصغيرة', description: 'Questions flash à réponse courte', className: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200' },
  'chasse-erreurs': { label: 'Chasse aux erreurs', labelAr: 'تصيد الأخطاء', description: 'Repérer et corriger les erreurs d’une solution', className: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-300' },
  entrainement: { label: 'Entraînement', labelAr: 'تمارين تطبيقية', description: 'Exercices classiques du thème', className: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' },
  'plus-loin': { label: 'Pour aller plus loin', labelAr: 'للتعمق أكثر', description: 'Exercices qui combinent plusieurs idées', className: 'bg-violet-100 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300' },
  defi: { label: 'Défi olympique', labelAr: 'تحدٍّ أولمبي', description: 'Problèmes du niveau de la compétition', className: 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300' },
  'test-blanc': { label: 'Test blanc', labelAr: 'اختبار تجريبي', description: 'Sujet chronométré au format de l’épreuve', className: 'bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300' },
  annale: { label: 'Annales', labelAr: 'مواضيع سابقة', description: 'Sujets réels des compétitions', className: 'bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300' },
  'guide-seance': { label: 'Guide de séance', labelAr: 'دليل الحصة', description: 'Déroulé, durée et conseils d’animation', className: 'bg-surface-strong text-text-secondary' },
};

export const OLYMPIAD_DOCUMENT_TYPE_ORDER = Object.keys(OLYMPIAD_DOCUMENT_TYPES) as OlympiadDocumentType[];
export const OLYMPIAD_SERIES_TYPE_ORDER = OLYMPIAD_DOCUMENT_TYPE_ORDER.filter(
  (type): type is OlympiadSeriesType => type !== 'fiche-methode' && type !== 'guide-seance'
);

export const OLYMPIAD_FILE_VARIANTS: Record<OlympiadFileVariant, string> = {
  enonces: 'Énoncés',
  'enonces-indications': 'Énoncés + indications',
  'corrige-eleve': 'Corrigé',
  'corrige-prof': 'Corrigé professeur',
};
export const OLYMPIAD_FILE_VARIANT_ORDER = Object.keys(OLYMPIAD_FILE_VARIANTS) as OlympiadFileVariant[];

export const OLYMPIAD_COMPETITIONS: Record<OlympiadCompetition, string> = {
  'mmc-junior': 'MMC Junior',
  'mmc-senior': 'MMC Senior',
  'ministere-regional': 'Olympiades régionales',
  'ministere-national': 'Olympiades nationales',
  pamo: 'PAMO',
  amo: 'AMO',
  ofm: 'OFM',
  imo: 'IMO',
  imc: 'IMC',
};

export const OLYMPIAD_STARS: OlympiadStars[] = [1, 2, 3, 4];

/** Les deux jeux QCM d'un thème (mode « revision » puis « exercices » du moteur de QCM). */
export const OLYMPIAD_QUIZ_LABELS = { revision: 'Je vérifie la méthode', exercices: 'Je m’entraîne' } as const;

export function starsLabel(stars?: number) {
  const value = Math.min(Math.max(Math.round(stars || 1), 1), 4);
  return '★'.repeat(value);
}

export function getOlympiadLevel(id?: string | null) {
  return OLYMPIAD_LEVELS.find((level) => level.id === id) || null;
}

export function isOlympiadDomain(value?: string | null): value is OlympiadDomain {
  return Boolean(value && value in OLYMPIAD_DOMAINS);
}

export function isOlympiadSeriesType(value?: string | null): value is OlympiadSeriesType {
  return OLYMPIAD_SERIES_TYPE_ORDER.includes(value as OlympiadSeriesType);
}

/** Cycle et préfixe de niveau enregistrés sur les ressources et les statistiques d'un thème. */
export const OLYMPIAD_CYCLE_ID = 'olympiades';

// ---------- Adresses ----------

export const OLYMPIADS_PATH = '/olympiades';
export const OLYMPIAD_ANNALES_PATH = '/olympiades/annales';
export const OLYMPIAD_MOCK_TESTS_PATH = '/olympiades/tests-blancs';

export function olympiadMockTestPath(test: { levelId: string; number: number }) {
  return `${OLYMPIAD_MOCK_TESTS_PATH}/${test.levelId}/${test.number}`;
}

export function olympiadLevelPath(levelId: string) {
  return `${OLYMPIADS_PATH}/${levelId}`;
}

type ThemeAddress = { levelId: string; domain: string; title: string };

export function olympiadThemeSlug(theme: Pick<ThemeAddress, 'title'>) {
  return slugify(theme.title);
}

export function olympiadThemePath(theme: ThemeAddress) {
  return `${olympiadLevelPath(theme.levelId)}/${theme.domain}/${olympiadThemeSlug(theme)}`;
}

export function olympiadSeriesPath(theme: ThemeAddress, seriesType: OlympiadSeriesType) {
  return `${olympiadThemePath(theme)}/${seriesType}`;
}

export function olympiadQuizPath(theme: ThemeAddress, quizId: string) {
  return `${olympiadThemePath(theme)}/jeu/${quizId}`;
}

/** Thème d'une adresse : même domaine et même titre (en adresse). */
export function findOlympiadTheme<T extends ThemeAddress>(themes: T[], domain?: string, slug?: string): T | null {
  return themes.find((theme) => theme.domain === domain && olympiadThemeSlug(theme) === slug) || null;
}

/** Ordre de progression : domaine (ordre du niveau), puis ordre saisi, puis titre. */
export function sortOlympiadThemes<T extends { levelId: string; domain: string; order?: number; title: string }>(themes: T[]): T[] {
  return [...themes].sort((left, right) => {
    const domains = getOlympiadLevel(left.levelId)?.domains || BASE_DOMAINS;
    const byDomain = domains.indexOf(left.domain as OlympiadDomain) - domains.indexOf(right.domain as OlympiadDomain);
    if (byDomain) return byDomain;
    return (left.order || 0) - (right.order || 0) || left.title.localeCompare(right.title, 'fr');
  });
}

// ---------- « Par où commencer ? » ----------

export type StartClass = '1ac' | '2ac' | '3ac' | 'tc' | '1bac' | '2bac' | 'sup';
export type StartExperience = 'debutant' | 'deja' | 'qualifie';

export const START_CLASSES: Array<{ value: StartClass; label: string }> = [
  { value: '1ac', label: '1re année collège' },
  { value: '2ac', label: '2e année collège' },
  { value: '3ac', label: '3e année collège' },
  { value: 'tc', label: 'Tronc commun' },
  { value: '1bac', label: '1re année bac' },
  { value: '2bac', label: '2e année bac' },
  { value: 'sup', label: 'Université, CPGE, école' },
];

export const START_EXPERIENCES: Array<{ value: StartExperience; label: string }> = [
  { value: 'debutant', label: 'Je débute' },
  { value: 'deja', label: 'J’ai déjà participé' },
  { value: 'qualifie', label: 'Qualifié(e) au national ou en stage' },
];

/** Niveau conseillé selon la classe et l'expérience. */
export function recommendOlympiadLevel(classe: StartClass, experience: StartExperience): OlympiadLevelId {
  if (classe === 'sup') return 'universite';
  if (classe === '1ac' || classe === '2ac') return experience === 'qualifie' ? 'beta' : 'gamma';
  if (classe === '3ac' || classe === 'tc') return experience === 'qualifie' ? 'alpha' : 'beta';
  return experience === 'qualifie' ? 'elite' : 'alpha';
}
