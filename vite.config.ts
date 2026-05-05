import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.SEMANTIC_SCHOLAR_API_KEY': JSON.stringify(env.SEMANTIC_SCHOLAR_API_KEY || ''),
      'process.env.JINA_API_KEY': JSON.stringify(env.JINA_API_KEY || ''),
      'process.env.OPEN_ALEX': JSON.stringify(env.OPEN_ALEX || ''),
      'process.env.NCBI_EMAIL': JSON.stringify(env.NCBI_EMAIL || ''),
      'process.env.NCBI_TOOL': JSON.stringify(env.NCBI_TOOL || ''),
      'process.env.NCBI_API_KEY': JSON.stringify(env.NCBI_API_KEY || ''),
      'process.env.TAVILY_API_KEY': JSON.stringify(env.TAVILY_API_KEY || ''),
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
  };
});
