import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { isolateDisplayMath, MathText } from '../../src/components/MathText';

describe('MathText — formules en bloc', () => {
  it('isole un $$…$$ collé au texte', () => {
    expect(isolateDisplayMath('Ainsi $$a = b.$$ Donc fini.')).toBe('Ainsi\n\n$$\na = b.\n$$\n\nDonc fini.');
    expect(isolateDisplayMath('sans bloc $x$')).toBe('sans bloc $x$');
  });

  it('rend en bloc centré un $$…$$ au milieu d’un paragraphe', () => {
    const { container } = render(<MathText>{String.raw`Par exemple : $$\begin{array}{cc} 1 & 2 \\ 3 & 4 \end{array}$$ Lignes : 3 et 7.`}</MathText>);
    expect(container.querySelectorAll('.katex-display')).toHaveLength(1);
    expect(container.textContent).toContain('Lignes : 3 et 7.');
  });

  it('laisse le mode en ligne intact', () => {
    const { container } = render(<MathText inline>{'Choix $$x$$'}</MathText>);
    expect(container.querySelectorAll('.katex-display')).toHaveLength(0);
  });
});

describe('MathText — figures', () => {
  it('renders a Markdown figure as an image', () => {
    const { container } = render(<MathText>{'Énoncé.\n\n![Triangle ABC](/olympiades/figures/ba-mediane.svg)'}</MathText>);
    const image = container.querySelector('img');
    expect(image).toHaveAttribute('src', '/olympiades/figures/ba-mediane.svg');
    expect(image).toHaveAttribute('alt', 'Triangle ABC');
  });
});
