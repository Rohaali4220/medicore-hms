import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/medicore-hms/',       // deployed under github.com/Rohaali4220/medicore-hms
  server: { port: 5173 },
});
