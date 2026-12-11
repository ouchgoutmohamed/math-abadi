import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  Menu,
  X,
  ChevronDown,
  FileText,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { BRAND_NAME } from '@/src/lib/brand';
import { toPlainText } from '@/src/lib/quiz';
import { cachedRead } from '@/src/lib/publicCache';
import { BrandLogo } from './BrandLogo';
import { ProgrammeExplorer } from './ProgrammeExplorer';
import { ThemeToggle } from './ThemeToggle';
import { SiteSearch } from './SiteSearch';
import { ExamsMenu, OlympiadsMenu } from './HeaderMenus';
import { FacebookIcon, InstagramIcon, LinkedInIcon, TikTokIcon, XIcon, YouTubeIcon } from './SocialIcons';

/** Menu principal, dans l'ordre voulu (après Accueil et Cours). */
const MAIN_LINKS = [
  { to: '/exercises', label: 'Devoirs' },
  { to: '/olympiades', label: 'Olympiades' },
  { to: '/exams', label: 'Examens' },
  { to: '/concours', label: 'Préparation au concours' },
];

/** Liens simples du menu : Cours et Devoirs ont leur propre menu déroulant. */
const NAV_LINKS = MAIN_LINKS.filter((link) => link.to !== '/exercises');

/** Sur ordinateur, Olympiades et Examens ont aussi leur menu déroulant. */
const DESKTOP_LINKS = NAV_LINKS.filter((link) => link.to !== '/olympiades' && link.to !== '/exams');

const desktopLinkClass = (isActive: boolean) =>
  cn(
    'relative py-2 text-sm font-bold whitespace-nowrap transition-colors hover:text-primary',
    'after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:transition-all',
    isActive ? 'text-primary after:bg-brand-orange' : 'after:bg-transparent'
  );

const mobileLinkClass = (isActive: boolean) =>
  cn(
    'flex items-center justify-between rounded-2xl px-4 py-3 text-base font-bold transition-colors',
    isActive ? 'bg-primary-soft text-primary' : 'hover:bg-surface-muted'
  );
import { courseService, curriculumService, cycleService, exerciseService, levelService, resourceService, settingsService } from '../lib/firestore';
import type { Cycle, Level, SiteSettings } from '../admin/types';
import { findBySlug, getSectionLabel, levelPath as sectionPath, parseSectionSlug } from '../lib/seoRoutes';
import { getAcademicLevel } from '../data/academicConfig';
import {
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_DOMAINS,
  findOlympiadTheme,
  getOlympiadLevel,
  isOlympiadDomain,
  isOlympiadSeriesType,
} from '../data/olympiadConfig';
import { loadOlympiadThemes } from '../pages/olympiades/useOlympiadData';

/**
 * Menu déroulant de l'en-tête (Cours, Devoirs) : s'ouvre au survol ou au clic,
 * avec la bascule Collège / Lycée et les niveaux.
 */
function MegaMenu({
  id,
  label,
  isActive,
  openMenu,
  setOpenMenu,
  allHref,
  allLabel,
  onNavigate,
  children,
}: {
  id: string;
  label: string;
  isActive: boolean;
  openMenu: string | null;
  setOpenMenu: React.Dispatch<React.SetStateAction<string | null>>;
  allHref: string;
  allLabel: string;
  onNavigate: () => void;
  children: React.ReactNode;
}) {
  const hoverOpenedAtRef = React.useRef(0);
  const isOpen = openMenu === id;

  return (
    <div
      data-mega-menu={id}
      className="relative"
      onMouseEnter={() => {
        hoverOpenedAtRef.current = Date.now();
        setOpenMenu(id);
      }}
      onMouseLeave={() => setOpenMenu((current) => (current === id ? null : current))}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={() => {
          const justOpenedByHover = Date.now() - hoverOpenedAtRef.current < 600;
          setOpenMenu((current) => (current === id && !justOpenedByHover ? null : id));
        }}
        className={cn(desktopLinkClass(isActive), 'flex items-center gap-1 py-8')}
      >
        {label}
        <ChevronDown className={cn('w-4 h-4 transition-transform', isOpen && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 w-[440px] bg-surface border border-border rounded-3xl shadow-2xl p-5"
          >
            {children}
            <Link
              to={allHref}
              onClick={onNavigate}
              className="mt-4 flex items-center justify-center gap-1 rounded-2xl bg-surface-muted py-2.5 text-sm font-bold text-text-secondary hover:text-primary transition-colors"
            >
              {allLabel} <ChevronRight className="w-4 h-4" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = React.useState<string | null>(null);
  const [cycles, setCycles] = React.useState<Cycle[]>([]);
  const [levels, setLevels] = React.useState<Level[]>([]);
  const [breadcrumbLabels, setBreadcrumbLabels] = React.useState<Record<string, string>>({});
  const [settings, setSettings] = React.useState<SiteSettings | null>(null);
  const location = useLocation();

  const breadcrumbs = location.pathname.split('/').filter(Boolean);
  // Adresses lisibles : /2eme-annee-college/… (leçons) et /2eme-annee-college/devoirs/… (devoirs).
  const currentSection = parseSectionSlug(breadcrumbs[0]);
  const sectionCycleId = currentSection ? getAcademicLevel(currentSection.levelId)?.cycleId : undefined;
  const isDevoirsSection = breadcrumbs[0] === 'exercises' || (Boolean(currentSection) && breadcrumbs[1] === 'devoirs');
  const isCoursesSection = breadcrumbs[0] === 'curriculum' || (Boolean(currentSection) && !isDevoirsSection);
  const currentCycleId = breadcrumbs[0] === 'curriculum' ? breadcrumbs[1] : isCoursesSection ? sectionCycleId : undefined;
  const devoirsCycleId =
    breadcrumbs[0] === 'exercises' ? new URLSearchParams(location.search).get('cycle') || undefined : isDevoirsSection ? sectionCycleId : undefined;

  const closeMenus = () => {
    setIsMenuOpen(false);
    setActiveMegaMenu(null);
  };

  React.useEffect(() => {
    setIsMenuOpen(false);
    setActiveMegaMenu(null);
  }, [location.pathname, location.search]);

  React.useEffect(() => {
    if (!activeMegaMenu) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest?.('[data-mega-menu]')) {
        setActiveMegaMenu(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [activeMegaMenu]);

  React.useEffect(() => {
    if (!isMenuOpen && !activeMegaMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        setActiveMegaMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen, activeMegaMenu]);

  React.useEffect(() => {
    const loadNavigationData = async () => {
      try {
        const [cycleData, levelData, settingsData] = await Promise.all([
          cycleService.getCycles(),
          levelService.getLevels(),
          settingsService.getSiteSettings(),
        ]);

        setCycles(cycleData.filter((cycle) => cycle.isActive));
        setLevels(levelData.filter((level) => level.isActive));
        setSettings(settingsData);
      } catch (error) {
        console.error('Unable to load public navigation data:', error);
      }
    };

    void loadNavigationData();
  }, []);

  React.useEffect(() => {
    const loadBreadcrumbLabels = async () => {
      // Adresses lisibles : /tronc-commun/arithmetique-dans-n, /tronc-commun/devoirs/devoir-1-semestre-1
      const section = parseSectionSlug(breadcrumbs[0]);
      if (section) {
        try {
          if (breadcrumbs[1] === 'devoirs' && breadcrumbs[2]) {
            const exercises = await cachedRead('exercises:published', () => exerciseService.getExercises());
            const exercise = findBySlug(exercises || [], breadcrumbs[0], breadcrumbs[2]);
            setBreadcrumbLabels(exercise ? { [breadcrumbs[2]]: exercise.title } : {});
          } else if (breadcrumbs[1]) {
            const courses = await cachedRead(`courses:level:${section.levelId}`, () =>
              courseService.getCourses({ levelId: section.levelId, includeDrafts: false })
            );
            const course = findBySlug(courses || [], breadcrumbs[0], breadcrumbs[1]);
            setBreadcrumbLabels(course ? { [breadcrumbs[1]]: course.title } : {});
          } else {
            setBreadcrumbLabels({});
          }
        } catch {
          setBreadcrumbLabels({});
        }
        return;
      }

      // Olympiades : titre du thème et du jeu à la place de leur adresse.
      if (breadcrumbs[0] === 'olympiades' && breadcrumbs[1] !== 'tests-blancs' && breadcrumbs[3]) {
        try {
          const themes = await loadOlympiadThemes();
          const theme = findOlympiadTheme(
            themes.filter((item) => item.levelId === breadcrumbs[1]),
            breadcrumbs[2],
            breadcrumbs[3]
          );
          const labels: Record<string, string> = theme ? { [breadcrumbs[3]]: theme.title } : {};
          if (breadcrumbs[4] === 'jeu' && breadcrumbs[5]) {
            const quiz = await cachedRead(`resource:${breadcrumbs[5]}`, () => resourceService.getResource(breadcrumbs[5]));
            if (quiz) labels[breadcrumbs[5]] = toPlainText(quiz.title);
          }
          setBreadcrumbLabels(labels);
        } catch {
          setBreadcrumbLabels({});
        }
        return;
      }

      // Page d'un devoir : son titre à la place de son identifiant.
      if (breadcrumbs[0] === 'exercises' && breadcrumbs[1]) {
        const exerciseId = breadcrumbs[1];
        try {
          const exercise = await cachedRead(`exercise:${exerciseId}`, () => exerciseService.getExercise(exerciseId));
          setBreadcrumbLabels(exercise?.title ? { [exerciseId]: exercise.title } : {});
        } catch {
          setBreadcrumbLabels({});
        }
        return;
      }

      if (breadcrumbs[0] !== 'curriculum') {
        setBreadcrumbLabels({});
        return;
      }

      const nextLabels: Record<string, string> = {};

      try {
        if (breadcrumbs[3] && breadcrumbs[3] !== 'course') {
          const chapter = await curriculumService.getChapter(breadcrumbs[3]);
          if (chapter) {
            nextLabels[breadcrumbs[3]] = chapter.title;
          }
        }

        const courseId = breadcrumbs[3] === 'course' ? breadcrumbs[4] : breadcrumbs[4];
        if (courseId) {
          const course = await cachedRead(`course:${courseId}`, () => courseService.getCourse(courseId));
          if (course) {
            nextLabels[courseId] = course.title;
          }
        }

        if (breadcrumbs[5] === 'jeu' && breadcrumbs[6]) {
          const quiz = await cachedRead(`resource:${breadcrumbs[6]}`, () => resourceService.getResource(breadcrumbs[6]));
          if (quiz) {
            nextLabels[breadcrumbs[6]] = toPlainText(quiz.title);
          }
        }

        setBreadcrumbLabels(nextLabels);
      } catch (error) {
        console.error('Unable to load breadcrumb labels:', error);
        setBreadcrumbLabels({});
      }
    };

    void loadBreadcrumbLabels();
  }, [location.pathname]);

  const groupedCycles = cycles.map((cycle) => ({
    ...cycle,
    levels: levels
      .filter((level) => level.cycleId === cycle.id)
      .sort((left, right) => (left.order || 0) - (right.order || 0)),
  }));
  const collegeCycle =
    groupedCycles.find((cycle) => `${cycle.id} ${cycle.name}`.toLowerCase().includes('college') || `${cycle.id} ${cycle.name}`.toLowerCase().includes('collège')) ||
    groupedCycles[0];
  const lyceeCycle =
    groupedCycles.find((cycle) => `${cycle.id} ${cycle.name}`.toLowerCase().includes('lycee') || `${cycle.id} ${cycle.name}`.toLowerCase().includes('lycée')) ||
    groupedCycles.find((cycle) => cycle.id !== collegeCycle?.id) ||
    groupedCycles[0];

  const cycleMap = React.useMemo(
    () => new Map(cycles.map((cycle) => [cycle.id, cycle.name])),
    [cycles]
  );
  const levelMap = React.useMemo(
    () => new Map(levels.map((level) => [level.id, level.name])),
    [levels]
  );
  const socialLinks = React.useMemo(
    () => [
      { label: 'Facebook', href: settings?.facebookUrl || '', icon: FacebookIcon },
      { label: 'Instagram', href: settings?.instagramUrl || '', icon: InstagramIcon },
      { label: 'TikTok', href: settings?.tiktokUrl || '', icon: TikTokIcon },
      { label: 'YouTube', href: settings?.youtubeUrl || '', icon: YouTubeIcon },
      { label: 'X', href: settings?.twitterUrl || '', icon: XIcon },
      { label: 'LinkedIn', href: settings?.linkedinUrl || '', icon: LinkedInIcon },
    ],
    [settings]
  );

  const getBreadcrumbLabel = React.useCallback(
    (crumb: string, index: number) => {
      const previousCrumb = breadcrumbs[index - 1] || '';

      const section = parseSectionSlug(breadcrumbs[0]);
      if (section) {
        if (index === 0) return getSectionLabel(section);
        if (index === 1 && crumb === 'devoirs') return 'Devoirs';
        return breadcrumbLabels[crumb] || crumb.replace(/-/g, ' ');
      }

      if (index === 0) {
        const rootLabelMap: Record<string, string> = {
          curriculum: 'Programme',
          exercises: 'Devoirs',
          exams: 'Examens',
          olympiades: 'Olympiades',
          concours: 'Préparation au concours',
          resources: 'Ressources',
        };
        return rootLabelMap[crumb] || crumb.replace(/-/g, ' ');
      }

      if (breadcrumbs[0] === 'curriculum') {
        if (index === 1) {
          return cycleMap.get(crumb) || crumb;
        }

        if (index === 2) {
          return levelMap.get(crumb) || crumb;
        }

        if (index === 3) {
          if (crumb === 'course') {
            return 'Cours';
          }

          return breadcrumbLabels[crumb] || crumb;
        }

        if (index === 4) {
          return breadcrumbLabels[crumb] || crumb;
        }

        if (index === 5 && crumb === 'jeu') {
          return 'Jeu QCM';
        }

        if (index === 6 && breadcrumbs[5] === 'jeu') {
          return breadcrumbLabels[crumb] || 'Partie';
        }
      }

      if (breadcrumbs[0] === 'olympiades') {
        if (index === 1) {
          if (crumb === 'annales') return 'Annales';
          if (crumb === 'tests-blancs') return 'Tests blancs';
          if (crumb === 'enseignants') return 'Enseignants';
          if (crumb === 'parents') return 'Parents';
          if (crumb === 'glossaire') return 'Glossaire';
          if (crumb === 'calendrier') return 'Calendrier';
          return getOlympiadLevel(crumb)?.name || crumb;
        }
        if (breadcrumbs[1] === 'tests-blancs') {
          if (index === 2) return getOlympiadLevel(crumb)?.name || crumb;
          if (index === 3) return `Test n°${crumb}`;
        }
        if (index === 2 && isOlympiadDomain(crumb)) return OLYMPIAD_DOMAINS[crumb].label;
        if (index === 3) {
          // En attendant le titre du thème : l'adresse, avec une majuscule initiale.
          const fallback = crumb.replace(/-/g, ' ');
          return breadcrumbLabels[crumb] || fallback.charAt(0).toUpperCase() + fallback.slice(1);
        }
        if (index === 4) return crumb === 'jeu' ? 'Jeu QCM' : isOlympiadSeriesType(crumb) ? OLYMPIAD_DOCUMENT_TYPES[crumb].label : crumb;
        if (index === 5) return breadcrumbLabels[crumb] || 'Partie';
      }

      if (previousCrumb === 'curriculum') {
        return cycleMap.get(crumb) || crumb;
      }

      if (breadcrumbs[0] === 'exercises' && index === 1) {
        return breadcrumbLabels[crumb] || 'Devoir';
      }

      return crumb.replace(/-/g, ' ');
    },
    [breadcrumbs, breadcrumbLabels, cycleMap, levelMap]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface-muted text-text-primary font-sans selection:bg-primary selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link
            to="/"
            onClick={closeMenus}
            aria-label={`${BRAND_NAME} — accueil`}
            className="flex items-center group transition-transform hover:scale-[1.02] active:scale-95"
          >
            <BrandLogo />
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Navigation principale" className="hidden lg:flex items-center gap-4 xl:gap-6">
            <NavLink to="/" end className={({ isActive }) => desktopLinkClass(isActive)}>
              Accueil
            </NavLink>

            <MegaMenu
              id="cours"
              label="Cours"
              isActive={isCoursesSection}
              openMenu={activeMegaMenu}
              setOpenMenu={setActiveMegaMenu}
              allHref="/curriculum"
              allLabel="Tout le programme"
              onNavigate={closeMenus}
            >
              <ProgrammeExplorer variant="menu" showLessonPreview defaultCycleId={currentCycleId} onNavigate={closeMenus} />
            </MegaMenu>

            <MegaMenu
              id="devoirs"
              label="Devoirs"
              isActive={isDevoirsSection}
              openMenu={activeMegaMenu}
              setOpenMenu={setActiveMegaMenu}
              allHref="/exercises"
              allLabel="Tous les devoirs"
              onNavigate={closeMenus}
            >
              <ProgrammeExplorer variant="menu" target="devoirs" showLessonPreview defaultCycleId={devoirsCycleId} onNavigate={closeMenus} />
            </MegaMenu>

            <MegaMenu
              id="olympiades"
              label="Olympiades"
              isActive={breadcrumbs[0] === 'olympiades'}
              openMenu={activeMegaMenu}
              setOpenMenu={setActiveMegaMenu}
              allHref="/olympiades"
              allLabel="Toutes les olympiades"
              onNavigate={closeMenus}
            >
              <OlympiadsMenu onNavigate={closeMenus} />
            </MegaMenu>

            <MegaMenu
              id="examens"
              label="Examens"
              isActive={breadcrumbs[0] === 'exams'}
              openMenu={activeMegaMenu}
              setOpenMenu={setActiveMegaMenu}
              allHref="/exams"
              allLabel="Tous les examens"
              onNavigate={closeMenus}
            >
              <ExamsMenu onNavigate={closeMenus} />
            </MegaMenu>

            {DESKTOP_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => desktopLinkClass(isActive)}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <SiteSearch />
            <ThemeToggle />
            <button
              className="lg:hidden p-3 hover:bg-surface-strong rounded-2xl transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenus}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] lg:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-80 bg-surface shadow-2xl z-[70] lg:hidden flex flex-col"
            >
              <div className="p-6 border-b border-border-light flex items-center justify-between">
                <span className="font-bold text-lg">Menu</span>
                <button onClick={closeMenus} className="p-2 hover:bg-surface-strong rounded-xl transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav aria-label="Menu" className="flex-grow overflow-y-auto p-4 space-y-2">
                <NavLink to="/" end onClick={closeMenus} className={({ isActive }) => mobileLinkClass(isActive)}>
                  Accueil
                </NavLink>

                <div className="rounded-3xl bg-surface-muted p-3 space-y-3">
                  <div className="px-1 text-xs font-bold uppercase tracking-widest text-text-tertiary">Cours</div>
                  <ProgrammeExplorer variant="menu" defaultCycleId={currentCycleId} onNavigate={closeMenus} />
                </div>

                <div className="rounded-3xl bg-surface-muted p-3 space-y-3">
                  <div className="px-1 text-xs font-bold uppercase tracking-widest text-text-tertiary">Devoirs</div>
                  <ProgrammeExplorer variant="menu" target="devoirs" defaultCycleId={devoirsCycleId} onNavigate={closeMenus} />
                  <Link
                    to="/exercises"
                    onClick={closeMenus}
                    className="flex items-center justify-center gap-1 rounded-2xl bg-surface py-2.5 text-sm font-bold text-text-secondary hover:text-primary transition-colors"
                  >
                    Tous les devoirs <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                {NAV_LINKS.map((link) => (
                  <NavLink key={link.to} to={link.to} onClick={closeMenus} className={({ isActive }) => mobileLinkClass(isActive)}>
                    {link.label}
                    <ChevronRight className="w-4 h-4 text-text-faint" />
                  </NavLink>
                ))}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <div className="container mx-auto px-4 py-6 flex items-center gap-2 text-sm text-text-secondary overflow-x-auto whitespace-nowrap scrollbar-hide">
          <Link to="/" className="hover:text-primary flex items-center gap-1 shrink-0">
            <Home className="w-3.5 h-3.5" />
            <span>Accueil</span>
          </Link>
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={`${crumb}-${i}`}>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link 
                to={
                  parseSectionSlug(breadcrumbs[0]) && i === 1 && crumb === 'devoirs'
                    ? `/exercises?cycle=${getAcademicLevel(parseSectionSlug(breadcrumbs[0])!.levelId)?.cycleId}&niveau=${parseSectionSlug(breadcrumbs[0])!.levelId}`
                    : breadcrumbs[0] === 'olympiades' && i === 4 && crumb === 'jeu'
                      ? `/${breadcrumbs.slice(0, 4).join('/')}`
                      : `/${breadcrumbs.slice(0, i + 1).join('/')}`
                }
                className={cn(
                  // Olympiades : les libellés sont déjà écrits correctement (« Principe des tiroirs »).
                  breadcrumbs[0] === 'olympiades' ? 'hover:text-primary shrink-0' : 'capitalize hover:text-primary shrink-0',
                  i === breadcrumbs.length - 1 && "text-text-primary font-bold pointer-events-none"
                )}
              >
                {getBreadcrumbLabel(crumb, i)}
              </Link>
            </React.Fragment>
          ))}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-16 mt-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="col-span-1 lg:col-span-1">
              <div className="mb-6">
                <BrandLogo />
              </div>
              <p className="text-text-secondary max-w-sm leading-relaxed">
                {settings?.seoDescription || "La plateforme de référence pour l'apprentissage des mathématiques au Maroc. Cours, exercices et ressources gratuites."}
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-text-primary">Collège</h4>
              <ul className="space-y-3 text-sm text-text-secondary">
                {collegeCycle?.levels?.map((level) => (
                    <li key={level.id}>
                      <Link to={sectionPath(level.id)} className="hover:text-primary">
                        {level.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-text-primary">Lycée</h4>
              <ul className="space-y-3 text-sm text-text-secondary">
                {lyceeCycle?.levels?.map((level) => (
                    <li key={level.id}>
                      <Link to={sectionPath(level.id)} className="hover:text-primary">
                        {level.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-text-primary">Suivez-nous</h4>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((social) =>
                  social.href ? (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="w-10 h-10 bg-surface-muted rounded-xl flex items-center justify-center text-text-tertiary hover:bg-primary hover:text-white transition-all shadow-sm"
                    >
                      <social.icon className="w-5 h-5" />
                    </a>
                  ) : (
                    <div
                      key={social.label}
                      aria-label={`${social.label} indisponible`}
                      className="w-10 h-10 bg-surface-muted rounded-xl flex items-center justify-center text-text-faint shadow-sm"
                    >
                      <social.icon className="w-5 h-5" />
                    </div>
                  )
                )}
              </div>
              <div className="mt-8">
                <h4 className="font-bold mb-4 text-text-primary">Contact</h4>
                <ul className="space-y-3 text-sm text-text-secondary">
                  {settings?.contactEmail ? (
                    <li>
                      <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-2 hover:text-primary">
                        <Mail className="w-4 h-4" /> {settings.contactEmail}
                      </a>
                    </li>
                  ) : null}
                  <li className="flex items-center gap-2 hover:text-primary">
                    <FileText className="w-4 h-4" /> {settings?.tagline || 'Plateforme pédagogique de mathématiques'}
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-border-light mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-text-tertiary">
            <p>© {new Date().getFullYear()} {BRAND_NAME}. Tous droits réservés.</p>
            <nav aria-label="Liens du pied de page" className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {MAIN_LINKS.map((link) => (
                <Link key={link.to} to={link.to} className="hover:text-primary">
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
};
