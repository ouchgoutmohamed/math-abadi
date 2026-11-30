import React from 'react';

/**
 * Mode clair / sombre. La classe `dark` est posée sur <html> avant le premier
 * affichage par le petit script de index.html (pas de flash blanc), puis ce
 * module la tient à jour quand on clique sur le bouton soleil / lune.
 */
export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'abadi-maths:theme';

const THEME_COLORS: Record<Theme, string> = { light: '#283676', dark: '#0b1220' };

function readTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setTheme(theme: Theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Stockage indisponible (navigation privée) : le choix vaut pour cette visite.
  }
  listeners.forEach((listener) => listener());
}

export function useTheme() {
  const theme = React.useSyncExternalStore(subscribe, readTheme, () => 'light' as Theme);
  const toggleTheme = React.useCallback(() => setTheme(readTheme() === 'dark' ? 'light' : 'dark'), []);
  return { theme, setTheme, toggleTheme };
}
