import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { getDriveThumbnailUrl } from '../lib/driveFiles';
import { cn } from '../lib/utils';

interface DocumentThumbnailProps {
  /** Lien du document : la miniature n'existe que pour les fichiers Google Drive. */
  url?: string | null;
  /** Ouvre l'aperçu (clic sur la miniature). */
  onOpen?: () => void;
  className?: string;
}

/**
 * Petite image de la première page d'un document Google Drive.
 * Sans fichier Drive (ou si l'image ne charge pas), une icône prend sa place.
 */
export function DocumentThumbnail({ url, onOpen, className }: DocumentThumbnailProps) {
  const [failed, setFailed] = useState(false);
  const src = getDriveThumbnailUrl(url);
  const frame = cn('w-12 h-16 sm:w-14 sm:h-[74px] shrink-0 rounded-lg border border-border-light overflow-hidden', className);

  if (!src || failed) {
    return (
      <div aria-hidden="true" className={cn(frame, 'bg-surface-muted flex items-center justify-center text-text-faint')}>
        <FileText className="w-5 h-5" />
      </div>
    );
  }

  const image = (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover object-top"
    />
  );

  if (!onOpen) {
    return (
      <div aria-hidden="true" className={cn(frame, 'bg-white')}>
        {image}
      </div>
    );
  }

  // Raccourci à la souris : les boutons du document font la même chose au clavier.
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-hidden="true"
      onClick={onOpen}
      className={cn(frame, 'bg-white hover:ring-2 hover:ring-primary transition-all')}
    >
      {image}
    </button>
  );
}
