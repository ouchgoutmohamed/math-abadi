import { useEffect, useState } from 'react';
import type { CompetitionEvent, OlympiadExercise, OlympiadMockTest, OlympiadTheme, Resource } from '../../admin/types';
import { findOlympiadTheme, OLYMPIAD_CYCLE_ID } from '../../data/olympiadConfig';
import { olympiadService, resourceService } from '../../lib/firestore';
import { cachedRead } from '../../lib/publicCache';

/**
 * Tous les thèmes publiés, en mémoire 5 minutes : une seule lecture sert l'accueil, les niveaux
 * et les thèmes liés (quelques centaines de thèmes au plus).
 */
export function loadOlympiadThemes() {
  return cachedRead('olymp:themes:all', () => olympiadService.getThemes());
}

export function loadThemeResources(themeId: string) {
  return cachedRead(`resources:course:${themeId}`, () => resourceService.getResources({ courseId: themeId }));
}

export function loadThemeExercises(themeId: string) {
  return cachedRead(`olymp:exercises:${themeId}`, () => olympiadService.getExercises({ themeId }));
}

/** Référence du thème pour les statistiques (même forme qu'une leçon). */
export function themeStatsRef(theme: OlympiadTheme) {
  return { id: theme.id, title: theme.title, levelId: theme.levelId, cycleId: OLYMPIAD_CYCLE_ID };
}

type Loadable<T> = { status: 'loading' } | { status: 'error' } | ({ status: 'ready' } & T);

/** Thèmes publiés d'un niveau (tous les niveaux sans `levelId`). */
export function useLevelThemes(levelId?: string) {
  const [state, setState] = useState<Loadable<{ themes: OlympiadTheme[] }>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    loadOlympiadThemes()
      .then(
        (themes) =>
          !cancelled && setState({ status: 'ready', themes: levelId ? themes.filter((theme) => theme.levelId === levelId) : themes })
      )
      .catch((error) => {
        console.error('Unable to load olympiad themes:', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [levelId]);

  return state;
}

export interface ThemeContent {
  theme: OlympiadTheme;
  /** Thèmes publiés du niveau (thème précédent / suivant). */
  levelThemes: OlympiadTheme[];
  /** Tous les thèmes publiés (thèmes liés, parfois d'un autre niveau). */
  allThemes: OlympiadTheme[];
  resources: Resource[];
  exercises: OlympiadExercise[];
}

/** Le thème d'une adresse, ses documents et ses exercices publiés. `theme: null` = introuvable. */
export function useThemeContent(levelId?: string, domain?: string, slug?: string) {
  const [state, setState] = useState<Loadable<{ content: ThemeContent | null }>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });

    const load = async () => {
      const allThemes = await loadOlympiadThemes();
      const levelThemes = allThemes.filter((theme) => theme.levelId === levelId);
      const theme = findOlympiadTheme(levelThemes, domain, slug);
      if (!theme) return null;
      const [resources, exercises] = await Promise.all([loadThemeResources(theme.id), loadThemeExercises(theme.id)]);
      return {
        theme,
        levelThemes,
        allThemes,
        resources: resources.filter((resource) => resource.status === 'published'),
        exercises,
      };
    };

    load()
      .then((content) => !cancelled && setState({ status: 'ready', content }))
      .catch((error) => {
        console.error('Unable to load olympiad theme:', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [levelId, domain, slug]);

  return state;
}

/** Tous les tests blancs publiés (quelques dizaines au plus), en mémoire 5 minutes. */
export function loadOlympiadMockTests() {
  return cachedRead('olymp:mock-tests:all', () => olympiadService.getMockTests());
}

/** Tests blancs publiés, et les thèmes publiés (liens « Thèmes à revoir »). */
export function useMockTests() {
  const [state, setState] = useState<Loadable<{ tests: OlympiadMockTest[]; themes: OlympiadTheme[] }>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    Promise.all([loadOlympiadMockTests(), loadOlympiadThemes()])
      .then(([tests, themes]) => !cancelled && setState({ status: 'ready', tests, themes }))
      .catch((error) => {
        console.error('Unable to load olympiad mock tests:', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

/** Échéances publiées des compétitions, en mémoire 5 minutes. */
export function loadCompetitionEvents() {
  return cachedRead('olymp:events:all', () => olympiadService.getEvents());
}

export function useCompetitionEvents() {
  const [state, setState] = useState<Loadable<{ events: CompetitionEvent[] }>>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    loadCompetitionEvents()
      .then((events) => !cancelled && setState({ status: 'ready', events }))
      .catch((error) => {
        console.error('Unable to load competition events:', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
