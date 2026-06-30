import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite + React + Tailwind v4 (plugin resmi, tanpa file PostCSS terpisah).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, // gagal jelas jika 5173 dipakai (origin ini yang diizinkan CORS backend)
  },
});
