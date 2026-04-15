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
  normalizeStringList,
  normalizeTagList,
  parseFirebaseErrorMessage,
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
    expect(getStatusClasses('published')).toContain('text-green-700');
    expect(getStatusClasses('draft')).toContain('text-orange-700');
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

  it('parses Firebase permission errors with operation and path context', () => {
    const error = new Error(
      JSON.stringify({
        error: 'Missing or insufficient permissions.',
        operationType: 'delete',
        path: 'courses/course-1',
      })
    );

    expect(parseFirebaseErrorMessage(error)).toContain('Action bloquée: delete.');
    expect(parseFirebaseErrorMessage(error)).toContain('Chemin: courses/course-1.');
    expect(parseFirebaseErrorMessage(error)).toContain('base active: (default)');
  });

  it('maps storage and CORS failures to actionable upload guidance', () => {
    expect(
      parseFirebaseErrorMessage(
        new Error('https://firebasestorage.googleapis.com/v0/b/project/o?name=test.pdf blocked by CORS policy')
      )
    ).toContain('Upload bloque par la configuration du storage');
  });

  it('keeps generic error messages readable when JSON parsing fails', () => {
    expect(parseFirebaseErrorMessage(new Error('Erreur générique'))).toBe('Erreur générique');
  });

  it('maps offline and unknown errors to readable messages', () => {
    expect(
      parseFirebaseErrorMessage(
        new Error(
          JSON.stringify({
            error: 'Failed to get document because the client is offline',
            path: 'courses/course-2',
          })
        )
      )
    ).toContain('hors ligne');

    expect(parseFirebaseErrorMessage({ foo: 'bar' })).toContain('inconnue');
  });
});
