// Insère les figures dans les fichiers d'import (exercices) et des tests blancs : une image Markdown
// ajoutée à l'énoncé (avant « Solution de l'élève » pour une chasse aux erreurs) ou à la correction.
// Usage : node attach-figures.mjs <racine du site>   (sans effet si la figure est déjà présente)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { figures, mockFigures } from './figures.mjs';

const root = process.argv[2];
// Pas de crochets dans le texte alternatif : « ![…](…) » doit rester simple à reconnaître.
const md = (f) => `![${f.title.replace(/[[\]]/g, '')}](/olympiades/figures/${f.name}.svg)`;
function insert(text, image) {
  if (text.includes(image)) return text;
  const marker = '*Solution de l’élève.*';
  return text.includes(marker) ? text.replace(marker, `${image}\n\n${marker}`) : `${text}\n\n${image}`;
}
let count = 0;
const files = new Map();
const load = (path) => files.get(path) || (files.set(path, JSON.parse(readFileSync(path, 'utf8'))), files.get(path));
for (const f of figures) for (const target of f.attach) {
  const data = load(join(root, 'docs', 'olympiades', 'import', `${target.file}.json`));
  const exercise = data.exercises[target.index];
  exercise[target.field] = insert(exercise[target.field], md(f));
  count++;
}
for (const f of mockFigures) {
  const data = load(join(root, 'docs', 'olympiades', 'import', 'tests-blancs', `${f.test}.json`));
  const exercise = data.exercises[f.index];
  exercise[f.field] = insert(exercise[f.field], md(f));
  count++;
}
for (const [path, data] of files) writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
console.log(`${count} insertions dans ${files.size} fichiers.`);
