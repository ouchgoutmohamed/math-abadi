import { describe, expect, it, vi } from 'vitest';

vi.mock('@/src/lib/firebase', () => ({
  firebaseRuntimeInfo: {
    firestoreDatabaseId: '(default)',
  },
}));

import {
  formatDate,
  getInitials,
  normalizeExternalFileUrl,
  parseFirebaseErrorMessage,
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
  });

  it('builds initials from name or email fallback', () => {
    expect(getInitials('Mohamed Ouchgout', null)).toBe('MO');
    expect(getInitials(null, 'ouchgoutmohamed@gmail.com')).toBe('O');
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
});
