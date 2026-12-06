// Construit les fonctions serveur Vercel (dossier api/) depuis server/*.ts, en un seul fichier chacune.
// Lancé par « npm run build » ; les fichiers produits sont aussi enregistrés dans Git.
import { build } from 'esbuild';

const entries = { page: 'server/page.ts', sitemap: 'server/sitemap.ts' };

for (const [name, entry] of Object.entries(entries)) {
  await build({
    entryPoints: [entry],
    outfile: `api/${name}.js`,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    legalComments: 'none',
    banner: { js: `// Fichier généré depuis ${entry} par scripts/build-api.mjs : ne pas modifier à la main.` },
    logLevel: 'warning',
  });
  console.log(`api/${name}.js`);
}
