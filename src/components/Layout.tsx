import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  Home, 
  ChevronRight, 
  Menu, 
  X, 
  Search, 
  ChevronDown, 
  Download, 
  Play, 
  FileText,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { CURRICULUM } from '../data/curriculum';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = React.useState<string | null>(null);
  const location = useLocation();

  const breadcrumbs = location.pathname.split('/').filter(Boolean);

  const closeMenus = () => {
    setIsMenuOpen(false);
    setActiveMegaMenu(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900 font-sans selection:bg-zinc-900 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to="/" onClick={closeMenus} className="flex items-center gap-2 group">
            <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 active:scale-95">
              <BookOpen className="text-white w-7 h-7" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-xl tracking-tight leading-none">MathMaroc</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mt-1">Excellence Maths</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-6">
            <Link to="/" className="text-sm font-bold hover:text-zinc-500 transition-colors">Accueil</Link>
            
            {CURRICULUM.map(cycle => (
              <div 
                key={cycle.id} 
                className="relative group"
                onMouseEnter={() => setActiveMegaMenu(cycle.id)}
                onMouseLeave={() => setActiveMegaMenu(null)}
              >
                <button className="flex items-center gap-1 text-sm font-bold hover:text-zinc-500 transition-colors py-8">
                  {cycle.name} <ChevronDown className="w-4 h-4" />
                </button>
                
                <AnimatePresence>
                  {activeMegaMenu === cycle.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-1/2 -translate-x-1/2 w-[400px] bg-white border border-zinc-200 rounded-3xl shadow-2xl p-6 grid grid-cols-1 gap-4"
                    >
                      {cycle.levels.map(level => (
                        <Link 
                          key={level.id}
                          to={`/curriculum/${cycle.id}/${level.id}`}
                          onClick={closeMenus}
                          className="flex items-center justify-between p-4 hover:bg-zinc-50 rounded-2xl transition-all group/item"
                        >
                          <div>
                            <div className="font-bold text-zinc-900">{level.name}</div>
                            <div className="text-xs text-zinc-400">{level.chapters.length} chapitres disponibles</div>
                          </div>
                          <ChevronRight className="w-5 h-5 text-zinc-300 group-hover/item:text-zinc-900 transition-colors" />
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            <Link to="/news" className="text-sm font-bold hover:text-zinc-500 transition-colors">Actualités</Link>
            <Link to="/resources" className="text-sm font-bold hover:text-zinc-500 transition-colors">Ressources</Link>
            <Link to="/about" className="text-sm font-bold hover:text-zinc-500 transition-colors">À propos</Link>
            <Link to="/contact" className="text-sm font-bold hover:text-zinc-500 transition-colors">Contact</Link>
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden xl:flex relative group">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input 
                type="text" 
                placeholder="Rechercher un chapitre..." 
                className="pl-9 pr-4 py-2 bg-zinc-100 border-none rounded-full text-sm focus:ring-2 focus:ring-zinc-900 transition-all w-48 focus:w-64 outline-none"
              />
            </div>
            <button 
              className="lg:hidden p-3 hover:bg-zinc-100 rounded-2xl transition-colors"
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
              className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-[70] lg:hidden flex flex-col"
            >
              <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
                <span className="font-bold text-lg">Menu</span>
                <button onClick={closeMenus} className="p-2 hover:bg-zinc-100 rounded-xl transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex-grow overflow-y-auto p-6 space-y-6">
                <Link to="/" onClick={closeMenus} className="block text-lg font-bold">Accueil</Link>
                
                {CURRICULUM.map(cycle => (
                  <div key={cycle.id} className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-zinc-400">{cycle.name}</div>
                    <div className="space-y-2 pl-2">
                      {cycle.levels.map(level => (
                        <Link 
                          key={level.id} 
                          to={`/curriculum/${cycle.id}/${level.id}`}
                          onClick={closeMenus}
                          className="block text-base font-medium hover:text-zinc-600"
                        >
                          {level.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="h-px bg-zinc-100" />
                <Link to="/news" onClick={closeMenus} className="block text-lg font-bold">Actualités</Link>
                <Link to="/resources" onClick={closeMenus} className="block text-lg font-bold">Ressources</Link>
                <Link to="/about" onClick={closeMenus} className="block text-lg font-bold">À propos</Link>
                <Link to="/contact" onClick={closeMenus} className="block text-lg font-bold">Contact</Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Breadcrumbs */}
      {breadcrumbs.length > 0 && (
        <div className="container mx-auto px-4 py-6 flex items-center gap-2 text-sm text-zinc-500 overflow-x-auto whitespace-nowrap scrollbar-hide">
          <Link to="/" className="hover:text-zinc-900 flex items-center gap-1 shrink-0">
            <Home className="w-3.5 h-3.5" />
            <span>Accueil</span>
          </Link>
          {breadcrumbs.map((crumb, i) => (
            <React.Fragment key={crumb}>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              <Link 
                to={`/${breadcrumbs.slice(0, i + 1).join('/')}`}
                className={cn(
                  "capitalize hover:text-zinc-900 shrink-0",
                  i === breadcrumbs.length - 1 && "text-zinc-900 font-bold pointer-events-none"
                )}
              >
                {crumb.replace(/-/g, ' ')}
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
      <footer className="bg-white border-t border-zinc-200 py-16 mt-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <div className="col-span-1 lg:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center">
                  <BookOpen className="text-white w-6 h-6" />
                </div>
                <span className="font-bold text-xl tracking-tight">MathMaroc</span>
              </div>
              <p className="text-zinc-500 max-w-sm leading-relaxed">
                La plateforme de référence pour l'apprentissage des mathématiques au Maroc. Cours, exercices et ressources gratuites.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-zinc-900">Collège</h4>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><Link to="/curriculum/college/1apic" className="hover:text-zinc-900">1ère année</Link></li>
                <li><Link to="/curriculum/college/2apic" className="hover:text-zinc-900">2ème année</Link></li>
                <li><Link to="/curriculum/college/3apic" className="hover:text-zinc-900">3ème année</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-zinc-900">Lycée</h4>
              <ul className="space-y-3 text-sm text-zinc-500">
                <li><Link to="/curriculum/lycee/tc" className="hover:text-zinc-900">Tronc Commun</Link></li>
                <li><Link to="/curriculum/lycee/1bac" className="hover:text-zinc-900">1ère année Bac</Link></li>
                <li><Link to="/curriculum/lycee/2bac" className="hover:text-zinc-900">2ème année Bac</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-zinc-900">Suivez-nous</h4>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all shadow-sm">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all shadow-sm">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all shadow-sm">
                  <Youtube className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-400 hover:bg-zinc-900 hover:text-white transition-all shadow-sm">
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
              <div className="mt-8">
                <h4 className="font-bold mb-4 text-zinc-900">Contact</h4>
                <ul className="space-y-3 text-sm text-zinc-500">
                  <li className="flex items-center gap-2 hover:text-zinc-900 cursor-pointer">
                    <Mail className="w-4 h-4" /> contact@mathmaroc.com
                  </li>
                  <li className="flex items-center gap-2 hover:text-zinc-900 cursor-pointer">
                    <FileText className="w-4 h-4" /> Formulaire de contact
                  </li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-zinc-100 mt-16 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-zinc-400">
            <p>© {new Date().getFullYear()} MathMaroc. Tous droits réservés.</p>
            <div className="flex gap-6">
              <Link to="/privacy" className="hover:text-zinc-900">Confidentialité</Link>
              <Link to="/terms" className="hover:text-zinc-900">Mentions légales</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
