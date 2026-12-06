import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { BRAND_AUTHOR, BRAND_LOGO_URL, BRAND_NAME, SITE_URL } from '../lib/brand';

interface SEOProps {
  /** Nom de la page, sans le nom du site : le titre devient « Nom de la page | Abadi Maths ». */
  title: string;
  description: string;
  type?: 'website' | 'article' | 'course';
  image?: string;
  keywords?: string[];
  courseData?: {
    name: string;
    description: string;
    provider: string;
  };
}

const DEFAULT_IMAGE = `${SITE_URL}${BRAND_LOGO_URL}`;

export function buildPageTitle(title: string) {
  const cleanTitle = title.trim();
  if (!cleanTitle || cleanTitle === BRAND_NAME) {
    return BRAND_NAME;
  }

  return cleanTitle.endsWith(`| ${BRAND_NAME}`) ? cleanTitle : `${cleanTitle} | ${BRAND_NAME}`;
}

export const SEO: React.FC<SEOProps> = ({
  title,
  description,
  type = 'website',
  image,
  keywords,
  courseData
}) => {
  const fullTitle = buildPageTitle(title);
  const shareImage = image || DEFAULT_IMAGE;
  const path = typeof window !== 'undefined' ? window.location.pathname : '/';
  const canonicalUrl = `${SITE_URL}${path === '/' ? '/' : path.replace(/\/+$/, '')}`;

  const publisher = {
    "@type": "Organization",
    "name": BRAND_NAME,
    "url": SITE_URL,
    "logo": DEFAULT_IMAGE,
    "founder": { "@type": "Person", "name": BRAND_AUTHOR }
  };

  // Le nom du site (og:site_name) et les données WebSite / Organization sont écrits en dur
  // dans index.html, pour que Google les lise sans exécuter JavaScript. Ici, seulement les cours.
  const jsonLd = courseData ? {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": courseData.name,
    "description": courseData.description,
    "inLanguage": "fr",
    "provider": { ...publisher, "name": courseData.provider || BRAND_NAME, "sameAs": SITE_URL }
  } : null;

  // Les balises écrites par le serveur (data-prerender) font doublon avec celles de React :
  // on les retire, sauf le JSON-LD de la page affichée (React ne l'écrit pas).
  useEffect(() => {
    document.head.querySelectorAll('[data-prerender]').forEach((element) => {
      const isCurrentJsonLd =
        element.tagName === 'SCRIPT' && element.getAttribute('data-prerender') === window.location.pathname;
      if (!isCurrentJsonLd) element.remove();
    });
  }, [canonicalUrl]);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && keywords.length > 0 ? <meta name="keywords" content={keywords.join(', ')} /> : null}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:image" content={shareImage} />

      {/* Twitter */}
      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={shareImage} />

      {/* Structured Data */}
      {jsonLd ? (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      ) : null}
    </Helmet>
  );
};
