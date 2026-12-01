import { describe, expect, it } from 'vitest';

import { getDriveFileId, getDrivePreviewUrl, getDriveThumbnailUrl } from '@/src/lib/driveFiles';

const ID = '1iCO9R5vhEJZz2ov7qJyysXZveafzkE0z';

describe('Google Drive links', () => {
  it('finds the file id in the link shapes used by the site', () => {
    expect(getDriveFileId(`https://drive.google.com/uc?export=download&id=${ID}`)).toBe(ID);
    expect(getDriveFileId(`https://drive.google.com/open?id=${ID}`)).toBe(ID);
    expect(getDriveFileId(`https://drive.google.com/file/d/${ID}/view?usp=sharing`)).toBe(ID);
    expect(getDriveFileId(`https://drive.google.com/file/u/0/d/${ID}/view`)).toBe(ID);
    expect(getDriveFileId(`https://docs.google.com/document/d/${ID}/edit?usp=sharing&rtpof=true&sd=true`)).toBe(ID);
  });

  it('ignores links that are not Google Drive files', () => {
    expect(getDriveFileId('https://example.com/cours.pdf')).toBeNull();
    expect(getDriveFileId(`https://example.com/uc?id=${ID}`)).toBeNull();
    expect(getDriveFileId('https://drive.google.com/drive/folders')).toBeNull();
    expect(getDriveFileId('pas un lien')).toBeNull();
    expect(getDriveFileId('')).toBeNull();
    expect(getDriveFileId(undefined)).toBeNull();
  });

  it('builds the preview and first-page thumbnail links', () => {
    const url = `https://drive.google.com/uc?export=download&id=${ID}`;
    expect(getDrivePreviewUrl(url)).toBe(`https://drive.google.com/file/d/${ID}/preview`);
    expect(getDriveThumbnailUrl(url)).toBe(`https://drive.google.com/thumbnail?id=${ID}&sz=w400`);
    expect(getDrivePreviewUrl('https://example.com/cours.pdf')).toBeNull();
    expect(getDriveThumbnailUrl('https://example.com/cours.pdf')).toBeNull();
  });
});
