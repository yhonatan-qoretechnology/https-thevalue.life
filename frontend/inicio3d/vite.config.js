import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Compila el inicio 3D a un solo JS y un solo CSS dentro de la web PHP:
   assets/web/inicio3d/inicio3d.js y assets/web/inicio3d/inicio3d.css */
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../../assets/web/inicio3d',
    emptyOutDir: true,
    cssCodeSplit: false,
    sourcemap: false,
    target: 'es2019',
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      input: 'src/main.jsx',
      output: {
        format: 'es',
        entryFileNames: 'inicio3d.js',
        assetFileNames: 'inicio3d.[ext]',
        inlineDynamicImports: true
      }
    }
  }
});
