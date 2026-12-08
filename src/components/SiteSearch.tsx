import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Loader2, Search, X } from 'lucide-react';
import { courseService, examService, exerciseService, olympiadService } from '../lib/firestore';
import { cachedRead } from '../lib/publicCache';
import { buildSearchIndex, SEARCH_KIND_LABELS, searchSite, type SearchItem } from '../lib/siteSearch';
import { cn } from '../lib/utils';

const KIND_CLASSES: Record<SearchItem['kind'], string> = {
  lecon: 'bg-primary-soft text-primary',
  devoir: 'bg-secondary-soft text-secondary',
  examen: 'bg-info-soft text-info',
  olympiade: 'bg-success-soft text-success',
};

/** Les contenus publiés, chargés une seule fois à la première recherche. */
async function loadIndex() {
  const settle = async <T,>(key: string, load: () => Promise<T[]>) => {
    try {
      return (await cachedRead(key, load)) || [];
    } catch (error) {
      console.warn('Recherche : contenu non chargé', key, error);
      return [] as T[];
    }
  };
  const [courses, exercises, exams, themes] = await Promise.all([
    settle('courses:published', () => courseService.getCourses({ includeDrafts: false })),
    settle('exercises:published', () => exerciseService.getExercises()),
    settle('exams:published', () => examService.getExams()),
    settle('olympiad-themes:published', () => olympiadService.getThemes()),
  ]);
  return buildSearchIndex({ courses, exercises, exams, themes });
}

/**
 * Petite barre de recherche de l'en-tête : une loupe qui ouvre un champ,
 * et les leçons, devoirs, examens et olympiades qui correspondent.
 */
export function SiteSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchItem[] | null>(null);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const navigate = useNavigate();
  const location = useLocation();

  const results = useMemo(() => (index ? searchSite(index, query) : []), [index, query]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();
    if (!index) void loadIndex().then(setIndex);

    const closeOnOutside = (event: PointerEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    return () => document.removeEventListener('pointerdown', closeOnOutside);
  }, [isOpen, index]);

  // Fermée à chaque changement de page.
  useEffect(() => {
    setIsOpen(false);
    setQuery('');
  }, [location.pathname]);

  useEffect(() => setActive(0), [query]);

  const open = (entry?: SearchItem) => {
    if (!entry) return;
    navigate(entry.path);
    setIsOpen(false);
    setQuery('');
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => Math.min(current + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => Math.max(current - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      open(results[active]);
    }
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-expanded={isOpen}
        aria-label="Rechercher une leçon, un devoir, un examen…"
        title="Rechercher"
        className="p-3 hover:bg-surface-strong rounded-2xl transition-colors text-text-secondary hover:text-primary"
      >
        <Search className="w-5 h-5" />
      </button>

      {isOpen ? (
        <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-20 sm:top-full sm:mt-2 sm:w-[26rem] z-[80] rounded-3xl border border-border bg-surface shadow-2xl p-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              ref={inputRef}
              type="search"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-label="Rechercher sur le site"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={onKeyDown}
              placeholder="Leçon, devoir, examen, olympiade…"
              className="w-full pl-9 pr-9 py-2.5 bg-surface-muted border border-border-light rounded-2xl text-sm outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fermer la recherche"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-text-tertiary hover:text-text-primary"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-2 max-h-[60vh] overflow-y-auto">
            {!index ? (
              <p className="flex items-center gap-2 px-3 py-3 text-sm text-text-secondary">
                <Loader2 className="w-4 h-4 animate-spin" /> Chargement…
              </p>
            ) : query.trim().length < 2 ? (
              <p className="px-3 py-3 text-xs text-text-tertiary">Tape au moins 2 lettres : « PGCD », « continuité », « devoir 2 »…</p>
            ) : results.length === 0 ? (
              <p className="px-3 py-3 text-sm text-text-secondary">Aucun résultat pour « {query.trim()} ».</p>
            ) : (
              <ul id={listId} role="listbox" aria-label="Résultats de la recherche" className="space-y-1">
                {results.map((entry, position) => (
                  <li key={`${entry.kind}:${entry.path}:${entry.title}`} role="option" aria-selected={position === active}>
                    <button
                      type="button"
                      onClick={() => open(entry)}
                      onMouseEnter={() => setActive(position)}
                      className={cn(
                        'w-full text-left px-3 py-2.5 rounded-2xl flex items-center gap-3 transition-colors',
                        position === active ? 'bg-surface-muted' : 'hover:bg-surface-muted'
                      )}
                    >
                      <span className={cn('shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide', KIND_CLASSES[entry.kind])}>
                        {SEARCH_KIND_LABELS[entry.kind]}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-text-primary truncate">{entry.title}</span>
                        <span className="block text-xs text-text-tertiary truncate">{entry.detail}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
