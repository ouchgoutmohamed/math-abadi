import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Facebook,
  Home, 
  ChevronRight, 
  Instagram,
  Menu, 
  X, 
  ChevronDown, 
  FileText,
  Twitter,
  Youtube,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { BRAND_NAME } from '@/src/lib/brand';
import { toPlainText } from '@/src/lib/quiz';
import { BrandLogo } from './BrandLogo';
import { courseService, curriculumService, cycleService, levelService, resourceService, settingsService } from '../lib/firestore';
import type { Cycle, Level, SiteSettings } from '../admin/types';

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

  const closeMenus = () => {
    setIsMenuOpen(false);
    setActiveMegaMenu(null);
  };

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
          const course = await courseService.getCourse(courseId);
          if (course) {
            nextLabels[courseId] = course.title;
          }
        }

        if (breadcrumbs[5] === 'jeu' && breadcrumbs[6]) {
          const quiz = await resourceService.getResource(breadcrumbs[6]);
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
      { label: 'YouTube', href: settings?.youtubeUrl || '', icon: Youtube },
      { label: 'Instagram', href: settings?.instagramUrl || '', icon: Instagram },
      { label: 'Facebook', href: settings?.facebookUrl || '', icon: Facebook },
      { label: 'X / Twitter', href: settings?.twitterUrl || '', icon: Twitter },
    ],
    [settings]
  );

  const getBreadcrumbLabel = React.useCallback(
    (crumb: string, index: number) => {
      const previousCrumb = breadcrumbs[index - 1] || '';

      if (index === 0) {
        const rootLabelMap: Record<string, string> = {
          curriculum: 'Programme',
          exercises: 'Devoirs',
          exams: 'Examens',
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

      if (previousCrumb === 'curriculum') {
        return cycleMap.get(crumb) || crumb;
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
          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-bold hover:text-primary transition-colors">Accueil</Link>
            
            {groupedCycles.map((cycle) => (
              <div 
                key={cycle.id} 
                className="relative group"
                onMouseEnter={() => setActiveMegaMenu(cycle.id)}
                onMouseLeave={() => setActiveMegaMenu(null)}
              >
                <button className="flex items-center gap-1 text-sm font-bold hover:text-primary transition-colors py-8">
                  {cycle.name} <ChevronDown className="w-4 h-4" />
                </button>
                
                <AnimatePresence>
                  {activeMegaMenu === cycle.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 w-[400px] bg-surface border border-border rounded-3xl shadow-2xl p-6 grid grid-cols-1 gap-4"
                    >
                      {cycle.levels.map((level) => (
                        <Link 
                          key={level.id}
                          to={`/curriculum/${cycle.id}/${level.id}`}
                          onClick={closeMenus}
                          className="flex items-center justify-between p-4 hover:bg-surface-muted rounded-2xl transition-all group/item"
                        >
                          <div>
                            <div className="font-bold text-text-primary">{level.name}</div>
                            <div className="text-xs text-text-tertiary">Programme disponible</div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-text-faint group-hover/item:text-primary transition-colors" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            <Link to="/exercises" className="text-sm font-bold hover:text-primary transition-colors">Devoirs</Link>
            <Link to="/resources" className="text-sm font-bold hover:text-primary transition-colors">Ressources</Link>
            <Link to="/exams" className="text-sm font-bold hover:text-primary transition-colors">Examens</Link>
          </nav>

          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-3 hover:bg-surface-strong rounded-2xl transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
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
              <div className="flex-grow overflow-y-auto p-6 space-y-6">
                <Link to="/" onClick={closeMenus} className="block text-lg font-bold">Accueil</Link>
                
                {groupedCycles.map((cycle) => (
                  <div key={cycle.id} className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-text-tertiary">{cycle.name}</div>
                    <div className="space-y-2 pl-2">
                      {cycle.levels.map((level) => (
                        <Link 
                          key={level.id} 
                          to={`/curriculum/${cycle.id}/${level.id}`}
                          onClick={closeMenus}
                          className="block text-base font-medium hover:text-primary"
                        >
                          {level.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="h-px bg-surface-strong" />
                <Link to="/exercises" onClick={closeMenus} className="block text-lg font-bold">Devoirs</Link>
                <Link to="/resources" onClick={closeMenus} className="block text-lg font-bold">Ressources</Link>
                <Link to="/exams" onClick={closeMenus} className="block text-lg font-bold">Examens</Link>
              </div>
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
                to={`/${breadcrumbs.slice(0, i + 1).join('/')}`}
                className={cn(
                  'capitalize hover:text-primary shrink-0',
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
                      <Link to={`/curriculum/${collegeCycle.id}/${level.id}`} className="hover:text-primary">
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
                      <Link to={`/curriculum/${lyceeCycle.id}/${level.id}`} className="hover:text-primary">
                        {level.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-text-primary">Suivez-nous</h4>
              <div className="flex gap-4">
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
            <div className="flex gap-6">
              <Link to="/resources" className="hover:text-primary">Ressources</Link>
              <Link to="/exercises" className="hover:text-primary">Devoirs</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
