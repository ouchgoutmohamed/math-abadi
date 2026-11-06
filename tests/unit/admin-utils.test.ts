import { describe, expect, it, vi } from 'vitest';

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import {
  formatDate,
  formatFileSize,
  getCycleLabel,
  getFiliereLabel,
  getInitials,
  getLevelLabel,
  getMediaKindFromMimeType,
  getStatusClasses,
  getStatusLabel,
  normalizeExternalFileUrl,
  normalizeExternalImageUrl,
  normalizeStringList,
  normalizeTagList,
  parseFirebaseErrorMessage,
  sanitizeExternalUrl,
  toCommaSeparatedString,
  toMultilineString,
} from '@/src/admin/lib/utils';

describe('admin utils', () => {
  it('formats string dates and falls back on invalid values', () => {
    expect(formatDate('2026-04-14T10:00:00.000Z')).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    expect(formatDate('not-a-date', 'fallback')).toBe('fallback');
    expect(formatDate(undefined, 'fallback')).toBe('fallback');
  });

  it('normalizes Google Drive links but leaves public urls unchanged', () => {
    expect(
      normalizeExternalFileUrl('https://drive.google.com/file/d/abc123/view?usp=sharing')
    ).toBe('https://drive.google.com/uc?export=download&id=abc123');
    expect(normalizeExternalFileUrl('https://example.com/file.pdf')).toBe('https://example.com/file.pdf');
    expect(normalizeExternalFileUrl('   ')).toBe('');
  });

  it('normalizes multiline and comma separated lists', () => {
    expect(normalizeStringList('  obj1\n\n obj2\n')).toEqual(['obj1', 'obj2']);
    expect(normalizeTagList(' algèbre,  géométrie ,, analyse ')).toEqual(['algèbre', 'géométrie', 'analyse']);
    expect(toMultilineString(['A', 'B'])).toBe('A\nB');
    expect(toCommaSeparatedString(['A', 'B'])).toBe('A, B');
  });

  it('formats file size and status/cycle/level mappings', () => {
    expect(formatFileSize()).toBe('0 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(getCycleLabel('college')).toBe('Collège');
    expect(getCycleLabel('unknown-cycle')).toBe('unknown-cycle');
    expect(getLevelLabel('1apic')).toContain('collège');
    expect(getFiliereLabel('sm')).toBe('Sciences Mathématiques');
    expect(getStatusLabel('published')).toBe('Publié');
    expect(getStatusLabel('draft')).toBe('Brouillon');
    expect(getStatusClasses('published')).toContain('text-success');
    expect(getStatusClasses('draft')).toContain('text-accent');
  });

  it('maps mime types to media kinds', () => {
    expect(getMediaKindFromMimeType('image/png')).toBe('image');
    expect(getMediaKindFromMimeType('application/pdf')).toBe('pdf');
    expect(getMediaKindFromMimeType('video/mp4')).toBe('video');
    expect(getMediaKindFromMimeType('application/octet-stream')).toBe('other');
  });

  it('builds initials from name or email fallback', () => {
    expect(getInitials('Mohamed Ouchgout', null)).toBe('MO');
    expect(getInitials(null, 'owner@example.com')).toBe('O');
    expect(getInitials(undefined, undefined)).toBe('A');
  });

  // --- Sécurité : assainissement des URL (audit M-03) ---

  it('rejects dangerous url schemes', () => {
    expect(sanitizeExternalUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeExternalUrl('JavaScript:alert(document.cookie)')).toBe('');
    expect(sanitizeExternalUrl('data:text/html;base64,PHNjcmlwdD4=')).toBe('');
    expect(sanitizeExternalUrl('vbscript:msgbox(1)')).toBe('');
    expect(sanitizeExternalUrl('pas une url')).toBe('');
  });

  it('keeps safe urls and relative paths', () => {
    expect(sanitizeExternalUrl('https://example.com/file.pdf')).toBe('https://example.com/file.pdf');
    expect(sanitizeExternalUrl('http://example.com/a.png')).toBe('http://example.com/a.png');
    expect(sanitizeExternalUrl('mailto:contact@example.com')).toBe('mailto:contact@example.com');
    expect(sanitizeExternalUrl('/curriculum/lycee/2bac')).toBe('/curriculum/lycee/2bac');
    expect(sanitizeExternalUrl('')).toBe('');
  });

  it('strips dangerous schemes from admin url fields', () => {
    expect(normalizeExternalFileUrl('javascript:alert(1)')).toBe('');
    expect(normalizeExternalImageUrl('javascript:alert(1)')).toBe('');
  });

  // --- Sécurité : messages d'erreur sans détail d'infrastructure (audit M-02) ---

  it('never leaks backend topology in user facing error messages', () => {
    const message = parseFirebaseErrorMessage(
      new Error("L'enregistrement a echoue. Verifiez vos droits puis reessayez.")
    );

    expect(message).toBe("L'enregistrement a echoue. Verifiez vos droits puis reessayez.");
    expect(message).not.toContain('users/');
    expect(message).not.toContain('adminAuthorizations');
    expect(message).not.toContain('VITE_FIREBASE');
    expect(message).not.toContain('(default)');
  });

  it('keeps generic error messages readable', () => {
    expect(parseFirebaseErrorMessage(new Error('Erreur générique'))).toBe('Erreur générique');
    expect(parseFirebaseErrorMessage({ foo: 'bar' })).toContain('inconnue');
  });
});
