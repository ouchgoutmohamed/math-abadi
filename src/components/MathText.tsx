import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '../lib/utils';

interface MathTextProps {
  children: string;
  /** Rendu sur une ligne (choix de réponse, titres) : pas de paragraphes. */
  inline?: boolean;
  className?: string;
}

const inlineComponents = {
  p: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
};

/**
 * remark-math n'affiche en bloc centré que les $$…$$ placés seuls sur leur ligne :
 * collé au texte (« Ainsi $$…$$ »), il serait rendu en ligne. On isole donc chaque bloc.
 */
export function isolateDisplayMath(text: string) {
  return text.replace(/[ \t]*\n?[ \t]*\$\$([\s\S]+?)\$\$[ \t]*\n?/g, (_match, formula: string) => `\n\n$$\n${formula.trim()}\n$$\n\n`);
}

/** Markdown + LaTeX entre $...$ : même rendu (remark-math + KaTeX) que les pages de cours. */
export function MathText({ children, inline = false, className }: MathTextProps) {
  const content = (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={inline ? inlineComponents : undefined}
    >
      {inline ? children : isolateDisplayMath(children)}
    </ReactMarkdown>
  );

  return inline ? (
    <span className={className}>{content}</span>
  ) : (
    <div
      className={cn(
        'leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_strong]:font-bold [&_.katex-display]:my-3 [&_.katex-display]:py-1 [&_.katex-display]:overflow-x-auto [&_.katex-display]:overflow-y-hidden [&_img]:block [&_img]:mx-auto [&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-border-light [&_img]:bg-white',
        className
      )}
    >
      {content}
    </div>
  );
}
