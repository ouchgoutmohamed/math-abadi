import React from 'react';
import { BRAND_AUTHOR, BRAND_MARK_DARK_URL, BRAND_MARK_URL } from '../lib/brand';
import { cn } from '../lib/utils';

interface BrandLogoProps {
  /** Affiche « Abdellah Abadi » sous le nom. */
  showAuthor?: boolean;
  size?: 'md' | 'lg';
  className?: string;
}

/** Le symbole seul : A bleu nuit en mode clair, A blanc en mode sombre (le ∀ reste orange). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <>
      <img src={BRAND_MARK_URL} alt="" width={83} height={97} className={cn(className, 'dark:hidden')} />
      <img src={BRAND_MARK_DARK_URL} alt="" width={83} height={97} className={cn(className, 'hidden dark:block')} />
    </>
  );
}

/**
 * Logo « Abadi Maths » : le A bleu et son reflet ∀ orange (« pour tout »), puis le
 * nom écrit en Montserrat 800 — « Abadi » en bleu nuit, « Maths » en orange, comme sur les fiches.
 */
export function BrandLogo({ showAuthor = true, size = 'md', className }: BrandLogoProps) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <BrandMark className={cn('w-auto shrink-0', size === 'lg' ? 'h-14' : 'h-11')} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-brand font-extrabold tracking-tight whitespace-nowrap',
            size === 'lg' ? 'text-3xl' : 'text-[1.4rem]'
          )}
        >
          <span className="text-brand-navy">Abadi</span> <span className="text-brand-orange">Maths</span>
        </span>
        {showAuthor ? (
          <span className="mt-1 text-[11px] font-semibold tracking-wide text-text-tertiary">{BRAND_AUTHOR}</span>
        ) : null}
      </span>
    </span>
  );
}
