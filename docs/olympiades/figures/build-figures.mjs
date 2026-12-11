// Génère les figures : SVG pour le site (public/olympiades/figures/), TikZ pour les fiches (tikz/),
// et un PDF de contrôle qui les rassemble toutes. Usage : node build-figures.mjs <racine du site>
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { figures, mockFigures } from './figures.mjs';

const root = process.argv[2];
const svgDir = join(root, 'public', 'olympiades', 'figures');
const tikzDir = join(root, 'docs', 'olympiades', 'figures', 'tikz');
const work = join(process.cwd(), 'controle');
[svgDir, tikzDir, work].forEach((dir) => mkdirSync(dir, { recursive: true }));

const all = [...figures, ...mockFigures];
const pages = [];
for (const f of all) {
  const scene = f.build();
  writeFileSync(join(svgDir, `${f.name}.svg`), scene.svg(f.title));
  const tikz = scene.tikz();
  writeFileSync(join(tikzDir, `${f.name}.tex`), tikz + '\n');
  pages.push(`\\section*{${f.name}}\\begin{center}${tikz}\\end{center}`);
}
writeFileSync(join(work, 'controle.tex'), `\\documentclass{article}\\usepackage[a4paper,margin=1.5cm]{geometry}\\usepackage{tikz}\\usepackage{amssymb}
\\definecolor{figink}{HTML}{1F2937}\\definecolor{figblue}{HTML}{2563EB}\\definecolor{figorange}{HTML}{EA580C}\\definecolor{figgray}{HTML}{9CA3AF}
\\begin{document}${pages.join('\n')}\\end{document}\n`);
execFileSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', 'controle.tex'], { cwd: work, stdio: 'pipe', timeout: 300000 });
console.log(`${all.length} figures : SVG et TikZ écrits, PDF de contrôle compilé.`);
