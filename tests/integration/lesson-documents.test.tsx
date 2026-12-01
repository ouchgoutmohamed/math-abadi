import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LessonDocuments } from '@/src/components/LessonDocuments';
import { makeResource } from '@/src/test/fixtures';

const PDF_ID = '1iCO9R5vhEJZz2ov7qJyysXZveafzkE0z';
const WORD_ID = '1-2i73sUHgXON4yB4IOo8dJNShaoKaanm';
const pdfUrl = `https://drive.google.com/uc?export=download&id=${PDF_ID}`;
const wordUrl = `https://drive.google.com/uc?export=download&id=${WORD_ID}`;
const latexUrl = 'https://drive.google.com/uc?export=download&id=1latexLatexLatexLatexLatex';

function renderDocuments() {
  const onPreview = vi.fn();
  const onDownload = vi.fn();
  const resources = [
    makeResource({ id: 'r-cours', title: 'Cours', category: 'cours', audience: 'eleve', fileUrl: '', pdfUrl, wordUrl, latexUrl }),
    makeResource({ id: 'r-resume', title: 'Résumé', category: 'resume', audience: 'eleve', fileUrl: '', pdfUrl: 'https://example.com/resume.pdf' }),
  ];
  render(<LessonDocuments resources={resources} onPreview={onPreview} onDownload={onDownload} />);
  return { onPreview, onDownload };
}

describe('LessonDocuments preview', () => {
  it('opens Drive PDFs in a preview window with « Télécharger » and « Fermer »', async () => {
    const { onPreview, onDownload } = renderDocuments();

    await userEvent.click(screen.getByRole('button', { name: 'Cours : aperçu en PDF' }));

    const dialog = screen.getByRole('dialog', { name: 'Cours' });
    expect(within(dialog).getByTitle('Aperçu : Cours (PDF)')).toHaveAttribute(
      'src',
      `https://drive.google.com/file/d/${PDF_ID}/preview`
    );
    expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ id: 'r-cours' }), 'pdf', pdfUrl);
    expect(onDownload).not.toHaveBeenCalled();

    const download = within(dialog).getByRole('link', { name: /Télécharger/ });
    expect(download).toHaveAttribute('href', pdfUrl);
    download.addEventListener('click', (event) => event.preventDefault());
    await userEvent.click(download);
    expect(onDownload).toHaveBeenCalledWith(expect.objectContaining({ id: 'r-cours' }), 'pdf', pdfUrl);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cours : aperçu en PDF' })).toHaveFocus();
  });

  it('previews Word files too, and closes with Escape', async () => {
    const { onPreview } = renderDocuments();

    await userEvent.click(screen.getByRole('button', { name: 'Cours : aperçu en Word' }));

    expect(screen.getByTitle('Aperçu : Cours (Word)')).toHaveAttribute('src', `https://drive.google.com/file/d/${WORD_ID}/preview`);
    expect(onPreview).toHaveBeenCalledWith(expect.objectContaining({ id: 'r-cours' }), 'word', wordUrl);

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps LaTeX and non-Drive links as direct downloads', () => {
    renderDocuments();

    expect(screen.getByRole('link', { name: 'Cours : télécharger en LaTeX' })).toHaveAttribute('href', latexUrl);
    expect(screen.getByRole('link', { name: 'Résumé : télécharger en PDF' })).toHaveAttribute('href', 'https://example.com/resume.pdf');
    expect(screen.queryByRole('button', { name: 'Résumé : aperçu en PDF' })).not.toBeInTheDocument();
  });

  it('shows the first page of the PDF on each Drive row', () => {
    renderDocuments();

    const row = screen.getByRole('button', { name: 'Cours : aperçu en PDF' }).closest('li')!;
    const thumbnail = row.querySelector('img');
    expect(thumbnail).toHaveAttribute('src', `https://drive.google.com/thumbnail?id=${PDF_ID}&sz=w400`);
    expect(thumbnail).toHaveAttribute('loading', 'lazy');

    const otherRow = screen.getByRole('link', { name: 'Résumé : télécharger en PDF' }).closest('li')!;
    expect(otherRow.querySelector('img')).toBeNull();
  });
});
