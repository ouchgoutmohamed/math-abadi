import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { QuizGame } from '@/src/components/QuizGame';
import type { QuizData } from '@/src/lib/quiz';

const quiz: QuizData = {
  title: 'Révision express',
  mode: 'revision',
  questions: [
    { type: 'qcm4', question: 'Combien font 2 + 2 ?', choices: ['4', '3', '5', '22'], explanation: 'Deux plus deux font quatre.', topic: 'Calcul' },
    { type: 'vrai_faux', question: '7 est un nombre premier.', answer: true, explanation: 'Ses seuls diviseurs sont 1 et 7.', topic: 'Nombres premiers' },
    { type: 'qcm2', question: 'Le PGCD de 4 et 6 vaut :', choices: ['2', '4'], topic: 'PGCD' },
  ],
};

/** Toujours 0,99 : le mélange de Fisher-Yates garde alors l'ordre d'origine. */
const keepOrder = () => 0.99;

describe('QuizGame', () => {
  it('plays a full game: feedback after each answer, score, mark /20, topics to review and best score', async () => {
    const onComplete = vi.fn();
    render(<QuizGame quizId="quiz-1" quiz={quiz} random={keepOrder} onComplete={onComplete} />);

    // Question 1 : bonne réponse.
    expect(screen.getByText('Question 1/3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '4' }));
    const feedback = screen.getByRole('status');
    expect(within(feedback).getByText('Bonne réponse !')).toBeInTheDocument();
    expect(within(feedback).getByText('Deux plus deux font quatre.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /Suivant/ }));

    // Question 2 : vrai / faux, mauvaise réponse.
    expect(screen.getByText('Question 2/3')).toBeInTheDocument();
    expect(screen.getByText('Vrai ou faux ?')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Faux' }));
    expect(within(screen.getByRole('status')).getByText('Mauvaise réponse')).toBeInTheDocument();
    expect(within(screen.getByRole('status')).getByText('Vrai')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Suivant/ }));

    // Question 3 : mauvaise réponse, puis résultat.
    await userEvent.click(screen.getByRole('button', { name: '4' }));
    await userEvent.click(screen.getByRole('button', { name: /Voir mon résultat/ }));

    expect(screen.getByLabelText('Score : 1 sur 3')).toHaveTextContent('1/3');
    expect(screen.getByText('Note : 6,7/20')).toBeInTheDocument();
    expect(screen.getByText(/Courage/)).toBeInTheDocument();
    const topics = screen.getByRole('heading', { name: 'Notions à revoir' }).parentElement!;
    expect(within(topics).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Nombres premiers', 'PGCD']);
    expect(onComplete).toHaveBeenCalledWith(1, 3);
    expect(JSON.parse(localStorage.getItem('abadi-maths:quiz-best:quiz-1')!)).toMatchObject({ score: 1, total: 3 });

    await userEvent.click(screen.getByRole('button', { name: /Revoir mes erreurs/ }));
    const review = screen.getByRole('region', { name: 'Mes erreurs' });
    expect(within(review).getAllByRole('listitem')).toHaveLength(2);
    expect(within(review).getByText('Ses seuls diviseurs sont 1 et 7.')).toBeInTheDocument();

    // Rejouer : nouvelle partie, meilleur score conservé.
    await userEvent.click(screen.getByRole('button', { name: /Rejouer/ }));
    expect(screen.getByText('Question 1/3')).toBeInTheDocument();
    for (const answer of ['4', 'Vrai', '2']) {
      await userEvent.click(screen.getByRole('button', { name: answer }));
      await userEvent.click(screen.getByRole('button', { name: /Suivant|Voir mon résultat/ }));
    }
    expect(screen.getByText('Note : 20/20')).toBeInTheDocument();
    expect(screen.getByText('Nouveau record !')).toBeInTheDocument();
    expect(screen.getByText('Aucune erreur : bravo !')).toBeInTheDocument();
    expect(onComplete).toHaveBeenLastCalledWith(3, 3);
  });
});
