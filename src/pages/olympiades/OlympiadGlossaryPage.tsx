import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookA, Search } from 'lucide-react';
import { SEO } from '../../components/SEO';
import { MathText } from '../../components/MathText';
import { getOlympiadLevel, OLYMPIADS_PATH, olympiadThemePath } from '../../data/olympiadConfig';
import type { OlympiadTheme } from '../../admin/types';
import { GLOSSARY_ENTRIES, glossaryAnchor, glossaryThemes, searchGlossary, type GlossaryEntry } from '../../data/olympiadGlossary';
import { cn } from '../../lib/utils';
import { BackLink } from './OlympiadStates';
import { useLevelThemes } from './useOlympiadData';

const NO_THEMES: OlympiadTheme[] = [];

function initial(term: string) {
  return term.normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toUpperCase();
}

/** Une entrée : mémorisée, pour que la recherche ne recalcule pas le KaTeX des entrées restantes. */
const GlossaryCard = React.memo(function GlossaryCard({ entry, themes }: { entry: GlossaryEntry; themes: OlympiadTheme[] }) {
  const linked = glossaryThemes(entry, themes);
  return (
    <div id={glossaryAnchor(entry)} className="scroll-mt-24 rounded-3xl border border-border bg-surface p-5 md:p-6 space-y-3">
      <dt className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-xl font-bold text-text-primary flex items-center gap-2">
          <BookA className="w-5 h-5 text-primary shrink-0" />
          {entry.term}
        </span>
        <span lang="ar" dir="rtl" className="text-lg font-bold text-text-secondary">{entry.termAr}</span>
      </dt>
      <dd className="space-y-3">
        <MathText className="text-text-primary">{entry.definition}</MathText>
        <div className="rounded-2xl bg-surface-muted p-4 text-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-text-tertiary mb-1">Exemple</p>
          <MathText className="text-text-primary">{entry.example}</MathText>
        </div>
        {linked.length > 0 ? (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-text-tertiary font-bold">À travailler :</span>
            {linked.map((theme) => {
              const level = getOlympiadLevel(theme.levelId);
              return (
                <Link
                  key={theme.id}
                  to={olympiadThemePath(theme)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-border hover:border-primary font-bold text-primary"
                >
                  <span className={cn('px-1.5 rounded-md text-[10px] text-white', level?.color.solid)}>{level?.name}</span>
                  {theme.title}
                </Link>
              );
            })}
          </p>
        ) : null}
      </dd>
    </div>
  );
});

/** /olympiades/glossaire : les techniques olympiques, en français et en arabe, avec leurs thèmes. */
const OlympiadGlossaryPage = () => {
  const { hash } = useLocation();
  const [query, setQuery] = useState('');
  const themesState = useLevelThemes();
  const themes = themesState.status === 'ready' ? themesState.themes : NO_THEMES;
  const entries = useMemo(() => searchGlossary(query), [query]);
  const letters = useMemo(() => [...new Set(GLOSSARY_ENTRIES.map((entry) => initial(entry.term)))], []);

  // Lien vers une entrée depuis une autre page : le routeur ne descend pas seul jusqu'à l'ancre.
  // On recommence une fois les thèmes chargés : leurs liens allongent les entrées du dessus.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash, themesState.status]);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12">
      <SEO
        title="Glossaire des olympiades de mathématiques"
        description="Les techniques des olympiades de mathématiques en français et en arabe : récurrence, absurde, invariants, principe des tiroirs, IAG, Cauchy-Schwarz, congruences, Fermat, chasse aux angles…"
      />
      <div className="max-w-3xl mx-auto space-y-8">
        <BackLink to={OLYMPIADS_PATH}>Olympiades</BackLink>

        <header className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold text-text-primary flex flex-wrap items-baseline gap-x-3">
            Glossaire <span lang="ar" dir="rtl" className="text-2xl md:text-3xl text-text-secondary">معجم المصطلحات</span>
          </h1>
          <p className="text-text-secondary">
            Les {GLOSSARY_ENTRIES.length} techniques à connaître, avec un exemple court et les thèmes où on les travaille.
          </p>
        </header>

        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="search"
              aria-label="Rechercher une technique"
              placeholder="Rechercher : tiroirs, modulo, cercle, مبدأ…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-border bg-surface text-sm outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          {!query ? (
            <nav aria-label="Index alphabétique" className="flex flex-wrap gap-1.5">
              {letters.map((letter) => {
                const first = GLOSSARY_ENTRIES.find((entry) => initial(entry.term) === letter)!;
                return (
                  <a
                    key={letter}
                    href={`#${glossaryAnchor(first)}`}
                    className="w-9 h-9 rounded-xl border border-border bg-surface flex items-center justify-center text-sm font-bold text-text-secondary hover:border-primary hover:text-primary"
                  >
                    {letter}
                  </a>
                );
              })}
            </nav>
          ) : null}
        </div>

        {entries.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-border p-8 text-center text-text-secondary">Aucune technique ne correspond à « {query} ».</p>
        ) : (
          <dl className="space-y-4">
            {entries.map((entry) => (
              <GlossaryCard key={entry.term} entry={entry} themes={themes} />
            ))}
          </dl>
        )}
      </div>
    </div>
  );
};

export default OlympiadGlossaryPage;
