import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base: the app works on GitHub Pages whatever the repository name.
export default defineConfig({
  base: './',
  plugins: [react()],
});
