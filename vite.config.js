import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base ensures PackNest works on GitHub Pages (/packnest/),
// Vercel, Netlify, Firebase Hosting, and local previews without changes.
export default defineConfig({
  base: './',
  plugins: [react()],
});
