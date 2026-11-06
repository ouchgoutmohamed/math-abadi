import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

function getManualChunk(id: string) {
  if (!id.includes('node_modules')) {
    return undefined;
  }

  if (/[\\/]node_modules[\\/](@firebase|firebase)[\\/]/.test(id)) {
    return 'vendor-firebase';
  }

  if (/[\\/]node_modules[\\/](react|react-dom|react-router-dom|react-helmet-async)[\\/]/.test(id)) {
    return 'vendor-react';
  }

  if (/[\\/]node_modules[\\/](react-markdown|remark-math|rehype-katex|katex|unified|remark-parse|remark-rehype|micromark|mdast-util|hast-util|unist-util)[\\/]/.test(id)) {
    return 'vendor-markdown';
  }

  if (/[\\/]node_modules[\\/](motion|framer-motion|lucide-react)[\\/]/.test(id)) {
    return 'vendor-ui';
  }

  return undefined;
}

// SECURITE (audit M-01) : le bloc `define` qui injectait `process.env.GEMINI_API_KEY` a ete
// supprime. `define` effectue une substitution textuelle a la compilation : la moindre
// occurrence de `process.env.GEMINI_API_KEY` dans `src/` aurait grave la cle en clair dans un
// fichier JavaScript public, immediatement moissonne par les robots qui scannent les bundles.
// Si un appel a Gemini devient necessaire, il doit passer par une fonction serverless.
export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: getManualChunk,
        },
      },
    },
  };
});
