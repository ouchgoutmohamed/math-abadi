// Google Analytics 4 — chargé uniquement en production, jamais sur /admin.
const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

let initialized = false;

const isEnabled = () => import.meta.env.PROD && Boolean(GA_ID);
const isAdminPath = (path: string) => path.startsWith('/admin');

export function initAnalytics() {
  if (initialized || !isEnabled()) return;
  initialized = true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  // Les pages vues sont envoyées manuellement (trackPageView) pour exclure /admin.
  window.gtag('config', GA_ID, { send_page_view: false });
}

export function trackPageView(path: string) {
  if (!isEnabled() || isAdminPath(path)) return;
  initAnalytics();
  // Petit délai pour laisser react-helmet mettre à jour document.title.
  window.setTimeout(() => {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, 100);
}

/**
 * Événement Google Analytics (téléchargement, visite de leçon, partie de jeu…).
 * Aucun nom ni identifiant de personne : seulement des identifiants de contenu.
 */
export function trackEvent(name: string, params: Record<string, string | number | boolean | undefined> = {}) {
  if (!isEnabled() || isAdminPath(window.location.pathname)) return;
  initAnalytics();
  const cleanParams = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== undefined && value !== ''));
  window.gtag('event', name, cleanParams);
}
