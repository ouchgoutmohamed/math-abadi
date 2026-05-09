import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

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

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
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
