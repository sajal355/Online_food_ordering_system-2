import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps asset URLs relative so the build works on GitHub Pages
// (https://sajal355.github.io/Online_food_ordering_system/).
export default defineConfig({
  base: './',
  plugins: [react()],
});
