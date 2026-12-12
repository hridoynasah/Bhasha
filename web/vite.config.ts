import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Relative base so the build works on GitHub Pages under any repository name.
// The app uses hash routing (#/lesson/1), so no 404 fallback is needed.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
