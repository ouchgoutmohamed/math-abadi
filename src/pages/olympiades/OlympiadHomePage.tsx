import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Archive, ArrowRight, BookA, Compass, HeartHandshake, School, Timer, Trophy } from 'lucide-react';
import { SEO } from '../../components/SEO';
import {
  OLYMPIAD_ANNALES_PATH,
  OLYMPIAD_MOCK_TESTS_PATH,
  OLYMPIAD_COMPETITIONS,
  OLYMPIAD_DOCUMENT_TYPES,
  OLYMPIAD_LEVELS,
  START_CLASSES,
  START_EXPERIENCES,
  getOlympiadLevel,
  olympiadLevelPath,
  recommendOlympiadLevel,
  type StartClass,
  type StartExperience,
} from '../../data/olympiadConfig';
import { NextDeadline } from '../../components/olympiades/NextDeadline';
import { OLYMPIAD_GLOSSARY_PATH } from '../../data/olympiadGlossary';
import { OLYMPIAD_PARENTS_PATH, OLYMPIAD_TEACHERS_PATH } from '../../data/olympiadGuides';
import { useDoneThemes } from '../../lib/olympiadProgress';
import { cn } from '../../lib/utils';
import { useLevelThemes } from './useOlympiadData';

const SELECT_CLASS =
  'w-full min-h-[48px] px-4 py-3 bg-surface border border-border rounded-2xl text-sm font-medium outline-none focus:ring-2 focus:ring-primary';

/** « Par où commencer ? » : classe + expérience → niveau conseillé (rien n'est envoyé). */
function StartFinder() {
  const [classe, setClasse] = useState<StartClass | ''>('');
  const [experience, setExperience] = useState<StartExperience>('debutant');
  const level = classe ? getOlympiadLevel(recommendOlympiadLevel(classe, experience)) : null;

  return (
    <section id="par-ou-commencer" aria-labelledby="start-title" className="scroll-mt-24 bg-surface rounded-[32px] border border-border shadow-sm p-6 md:p-8 space-y-5">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-secondary-soft text-secondary flex items-center justify-center shrink-0">
          <Compass className="w-6 h-6" />
        </div>
        <div>
          <h2 id="start-title" className="text-2xl font-bold text-text-primary">Par où commencer ?</h2>
          <p className="text-sm text-text-secondary">Deux questions pour trouver ton niveau.</p>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="space-y-2 block">
          <span className="text-sm font-bold text-text-primary">Ta classe</span>
          <select value={classe} onChange={(event) => setClasse(event.target.value as StartClass)} className={SELECT_CLASS}>
            <option value="">Choisir ta classe</option>
            {START_CLASSES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
        <label className="space-y-2 block">
          <span className="text-sm font-bold text-text-primary">Ton expérience</span>
          <select value={experience} onChange={(event) => setExperience(event.target.value as StartExperience)} className={SELECT_CLASS}>
            {START_EXPERIENCES.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>
      {level ? (
        <div role="status" className={cn('rounded-2xl border-l-4 p-4 space-y-3', level.color.soft, level.color.border)}>
          <p className="text-text-primary">
            Niveau conseillé : <strong className={level.color.text}>{level.name}</strong> — {level.tagline}.
          </p>
          <p className="text-sm text-text-secondary">
            Commence par les séries « {OLYMPIAD_DOCUMENT_TYPES['bon-depart'].label} » des premiers thèmes du parcours.
          </p>
          <Link
            to={olympiadLevelPath(level.id)}
            className="min-h-[44px] px-5 py-2.5 bg-primary text-white rounded-2xl text-sm font-bold inline-flex items-center gap-2 hover:bg-primary-hover transition-all"
          >
            Aller au niveau {level.name}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : null}
    </section>
  );
}

const OlympiadHomePage = () => {
  const { hash } = useLocation();
  const themesState = useLevelThemes();

  // Lien « Par où commencer ? » depuis une autre page : le routeur ne descend pas seul jusqu'à l'ancre.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash]);
  const { done } = useDoneThemes();
  const counts = useMemo(() => {
    const themes = themesState.status === 'ready' ? themesState.themes : [];
    return new Map(
      OLYMPIAD_LEVELS.map((level) => {
        const ids = themes.filter((theme) => theme.levelId === level.id).map((theme) => theme.id);
        return [level.id, { total: ids.length, done: ids.filter((id) => done.has(id)).length }];
      })
    );
  }, [themesState, done]);

  return (
    <div className="container mx-auto px-4 py-10 md:py-12 space-y-10">
      <SEO
        title="Olympiades de mathématiques"
        description="Préparer les olympiades de mathématiques du collège à l'université : MMC Junior, olympiades nationales, PAMO, IMO, IMC. Fiches méthode, exercices avec indications et corrigés."
      />

      <header className="space-y-4 max-w-3xl">
        <div className="flex items-center gap-2 text-secondary font-bold uppercase tracking-widest text-xs">
          <Trophy className="w-4 h-4" />
          <span>Olympiades</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">Olympiades de mathématiques</h1>
        <p lang="ar" dir="rtl" className="text-2xl font-bold text-text-secondary text-right sm:text-left">
          الأولمبياد في الرياضيات
        </p>
        <p className="text-text-secondary leading-relaxed">
          Du collège à l’université : MMC Junior, olympiades nationales, PAMO, AMO, OFM, IMO, MMC Senior et IMC. Pour chaque
          thème, une fiche méthode et des exercices avec indications et corrections.
        </p>
      </header>

      <NextDeadline />

      <section aria-labelledby="levels-title" className="space-y-4">
        <h2 id="levels-title" className="sr-only">Les niveaux</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {OLYMPIAD_LEVELS.map((level) => {
            const count = counts.get(level.id) || { total: 0, done: 0 };
            const percent = count.total ? Math.round((count.done / count.total) * 100) : 0;
            return (
              <li key={level.id}>
                <Link
                  to={olympiadLevelPath(level.id)}
                  className="group h-full block rounded-[32px] overflow-hidden border border-border bg-surface shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <div className={cn('px-6 py-5 text-white flex items-start justify-between gap-3', level.color.solid)}>
                    <div>
                      <p className="text-2xl font-bold">{level.name}</p>
                      <p className="text-sm text-white/90 font-medium">{level.tagline}</p>
                    </div>
                    <span lang="ar" dir="rtl" className="text-lg font-bold text-white/90">{level.nameAr}</span>
                  </div>
                  <div className="px-6 py-5 space-y-3">
                    <p className="text-sm font-bold text-text-primary">{level.classes}</p>
                    <p className="text-xs text-text-secondary">
                      {level.competitions.map((competition) => OLYMPIAD_COMPETITIONS[competition]).join(' · ')}
                    </p>
                    <div className="flex items-center justify-between text-xs text-text-tertiary">
                      <span>
                        {count.total > 0 ? `${count.total} thème${count.total > 1 ? 's' : ''}` : 'Bientôt disponible'}
                      </span>
                      <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:translate-x-1 group-hover:text-primary transition-all" />
                    </div>
                    {count.done > 0 ? (
                      <div aria-label={`Ma progression : ${count.done} thèmes faits sur ${count.total}`}>
                        <div className="h-2 rounded-full bg-surface-strong overflow-hidden">
                          <div className={cn('h-full rounded-full', level.color.bar)} style={{ width: `${percent}%` }} />
                        </div>
                        <p className="mt-1 text-xs text-text-tertiary">{count.done} / {count.total} thèmes faits</p>
                      </div>
                    ) : null}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <StartFinder />
        </div>
        <div className="flex flex-col gap-6">
          <Link
            to={OLYMPIAD_MOCK_TESTS_PATH}
            className="flex-1 rounded-[32px] border border-border bg-surface shadow-sm p-6 flex flex-col gap-3 hover:border-primary transition-all group"
          >
            <span className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-700 dark:bg-orange-950/50 dark:text-orange-300 flex items-center justify-center">
              <Timer className="w-6 h-6" />
            </span>
            <span className="text-2xl font-bold text-text-primary">Tests blancs</span>
            <span className="text-sm text-text-secondary">Un sujet complet en temps limité, puis les corrections et le barème pour te noter.</span>
            <span className="mt-auto text-sm font-bold text-primary inline-flex items-center gap-1">
              Faire un test <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
          <Link
            to={OLYMPIAD_ANNALES_PATH}
            className="flex-1 rounded-[32px] border border-border bg-surface shadow-sm p-6 flex flex-col gap-3 hover:border-primary transition-all group"
          >
            <span className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300 flex items-center justify-center">
              <Archive className="w-6 h-6" />
            </span>
            <span className="text-2xl font-bold text-text-primary">Annales</span>
            <span className="text-sm text-text-secondary">Sujets réels des compétitions, avec leurs corrigés quand ils sont disponibles.</span>
            <span className="mt-auto text-sm font-bold text-primary inline-flex items-center gap-1">
              Voir les sujets <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </div>
      </div>

      <nav aria-label="Espaces adultes et glossaire" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to={OLYMPIAD_TEACHERS_PATH}
          className="rounded-3xl border border-border bg-surface p-5 flex items-center gap-4 hover:border-primary transition-all group"
        >
          <span className="w-11 h-11 rounded-2xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
            <School className="w-6 h-6" />
          </span>
          <span className="flex-1">
            <span className="block font-bold text-text-primary">Espace enseignants</span>
            <span className="block text-sm text-text-secondary">Monter un club, plan de 30 séances, fiches professeur.</span>
          </span>
          <ArrowRight className="w-5 h-5 text-text-tertiary group-hover:translate-x-1 group-hover:text-primary transition-all" />
        </Link>
        <Link
          to={OLYMPIAD_PARENTS_PATH}
          className="rounded-3xl border border-border bg-surface p-5 flex items-center gap-4 hover:border-primary transition-all group"
        >
          <span className="w-11 h-11 rounded-2xl bg-secondary-soft text-secondary flex items-center justify-center shrink-0">
            <HeartHandshake className="w-6 h-6" />
          </span>
          <span className="flex-1">
            <span className="block font-bold text-text-primary">Espace parents <span lang="ar" dir="rtl" className="text-text-secondary">· فضاء الآباء</span></span>
            <span className="block text-sm text-text-secondary">Cinq questions pour accompagner votre enfant, en français et en arabe.</span>
          </span>
          <ArrowRight className="w-5 h-5 text-text-tertiary group-hover:translate-x-1 group-hover:text-primary transition-all" />
        </Link>
        <Link
          to={OLYMPIAD_GLOSSARY_PATH}
          className="rounded-3xl border border-border bg-surface p-5 flex items-center gap-4 hover:border-primary transition-all group"
        >
          <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
            <BookA className="w-6 h-6" />
          </span>
          <span className="flex-1">
            <span className="block font-bold text-text-primary">Glossaire <span lang="ar" dir="rtl" className="text-text-secondary">· معجم المصطلحات</span></span>
            <span className="block text-sm text-text-secondary">Les techniques olympiques : définition, exemple, thèmes.</span>
          </span>
          <ArrowRight className="w-5 h-5 text-text-tertiary group-hover:translate-x-1 group-hover:text-primary transition-all" />
        </Link>
      </nav>
    </div>
  );
};

export default OlympiadHomePage;
