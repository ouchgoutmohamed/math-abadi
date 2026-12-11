// Génère les fiches méthode (.tex autonomes), les compile avec xelatex et copie .tex + .pdf
// dans public/olympiades/fiches/ du site. Usage : node build-fiches.mjs <racine du site> [slug …]
// (sans slug : toutes les fiches ; avec des slugs : seulement celles-là).
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fiches } from './fiches-data.mjs';
import { ficheFigures } from '../figures/figures.mjs';

const here = dirname(fileURLToPath(import.meta.url));
/** Figure TikZ d'une fiche (générée par docs/olympiades/figures/build-figures.mjs), ou ''. */
function figureFor(slug, where) {
  const entry = ficheFigures.find((item) => item.slug === slug && (item.where || 'examples') === where);
  if (!entry) return '';
  const tikz = readFileSync(join(here, '..', 'figures', 'tikz', `${entry.name}.tex`), 'utf8').replace('[scale=0.75,', '[scale=0.62,');
  return `\\begin{center}\n${tikz}\n\\end{center}\n`;
}

const root = process.argv[2];
const out = join(root, 'public', 'olympiades', 'fiches');
const work = join(process.cwd(), 'build');
mkdirSync(out, { recursive: true });
mkdirSync(work, { recursive: true });

const COLORS = { gamma: '059669', beta: '2563EB', alpha: '7C3AED', elite: 'EA580C', universite: 'DB2777' };
const SITE = 'https://www.abdellahabadi.com';

const list = (items, env = 'itemize') =>
  `\\begin{${env}}[leftmargin=*,itemsep=2pt,topsep=2pt]\n${items.map((item) => `  \\item ${item}`).join('\n')}\n\\end{${env}}`;

function tex(f) {
  const examples = f.examples
    .map((e, i) => `\\noindent\\textbf{Exemple ${i + 1} — ${e.title}.} ${e.statement}\\par\n\\noindent\\textit{Solution.} ${e.solution}\\par\\medskip`)
    .join('\n');
  const configurations = f.configurations ? `\\rubrique{Configurations à connaître}\n${list(f.configurations)}\n` : '';
  return `% Fiche méthode — ${f.title} (niveau ${f.level}). Abdellah El Abbadi, ${SITE}${f.path}
% Compilation : xelatex (le titre arabe utilise la police Arial ; changer \\arabicfont si besoin).
\\documentclass[11pt]{article}
\\usepackage[a4paper,margin=1.6cm,bottom=2cm]{geometry}
\\usepackage{fontspec}
\\usepackage{amsmath,amssymb}
\\usepackage{xcolor}
\\usepackage[most]{tcolorbox}
\\usepackage{enumitem}
\\usepackage{fancyhdr}
\\usepackage[french]{babel}
\\usepackage[hidelinks]{hyperref}
\\usepackage{tikz}
\\definecolor{figink}{HTML}{1F2937}\\definecolor{figblue}{HTML}{2563EB}\\definecolor{figorange}{HTML}{EA580C}\\definecolor{figgray}{HTML}{9CA3AF}
\\TeXXeTstate=1
\\newfontfamily\\arabicfont[Script=Arabic]{Arial}
\\newcommand{\\ar}[1]{{\\NoAutoSpacing\\arabicfont\\beginR #1\\endR}}
\\definecolor{niveau}{HTML}{${COLORS[f.levelId]}}
\\newcommand{\\rubrique}[1]{\\par\\medskip{\\large\\bfseries\\color{niveau}#1}\\par\\smallskip}
\\setlength{\\parindent}{0pt}
\\pagestyle{fancy}\\fancyhf{}
\\renewcommand{\\headrulewidth}{0pt}
\\fancyfoot[C]{\\scriptsize\\color{gray}Abadi Maths — Olympiades · \\href{${SITE}${f.path}}{abdellahabadi.com${f.path}}}
\\begin{document}
\\begin{tcolorbox}[colback=niveau,colframe=niveau,coltext=white,arc=3mm,boxsep=2mm]
{\\small OLYMPIADES · Niveau ${f.level} (${f.classes}) · ${f.domain}}\\par\\smallskip
{\\raggedright\\hyphenpenalty=10000\\exhyphenpenalty=10000\\LARGE\\bfseries Fiche méthode — ${f.title}\\par}
\\hfill{\\large \\ar{${f.titleAr}}}
\\end{tcolorbox}

\\rubrique{1. L’idée}
\\begin{tcolorbox}[colback=niveau!6,colframe=niveau!50,arc=2mm]
${f.idea}
\\end{tcolorbox}
${figureFor(f.slug, 'idea')}
\\rubrique{2. La méthode}
${list(f.method, 'enumerate')}

\\rubrique{3. Exemples résolus}
${examples}
${figureFor(f.slug, 'examples')}${configurations}
\\rubrique{4. Pièges à éviter}
${list(f.pitfalls)}

\\rubrique{5. Quand y penser ?}
${list(f.signals)}
\\end{document}
`;
}

const only = process.argv.slice(3);
const report = [];
for (const f of fiches.filter((item) => !only.length || only.includes(item.slug))) {
  const source = tex(f);
  if (source.includes('${')) throw new Error(`Interpolation oubliée dans ${f.slug}`);
  const file = `fiche-methode-${f.slug}`;
  writeFileSync(join(work, `${file}.tex`), source);
  try {
    execFileSync('xelatex', ['-interaction=nonstopmode', '-halt-on-error', `${file}.tex`], { cwd: work, stdio: 'pipe', timeout: 240000 });
  } catch (error) {
    const log = existsSync(join(work, `${file}.log`)) ? readFileSync(join(work, `${file}.log`), 'utf8') : '';
    const lines = log.split('\n');
    const i = lines.findIndex((line) => line.startsWith('!'));
    console.log(`ÉCHEC ${file}\n${lines.slice(Math.max(0, i), i + 6).join('\n')}`);
    process.exitCode = 1;
    continue;
  }
  const log = readFileSync(join(work, `${file}.log`), 'utf8');
  const pages = Number(log.match(/Output written on .*\((\d+) pages?/)?.[1] || 0);
  const overfull = (log.match(/Overfull \\hbox/g) || []).length;
  const missing = (log.match(/Missing character/g) || []).length;
  copyFileSync(join(work, `${file}.tex`), join(out, `${file}.tex`));
  copyFileSync(join(work, `${file}.pdf`), join(out, `${file}.pdf`));
  report.push({ file, pages, overfull, missing });
}
console.table(report);
