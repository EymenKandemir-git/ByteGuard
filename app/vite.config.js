import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Vite builds and serves the app.
// - react(): lets Vite understand React (.jsx) files
// - tailwindcss(): turns Tailwind class names (like "bg-brand") into real CSS
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Always open on http://localhost:3001 (3000 is used by another project).
  server: { port: 3001, strictPort: true },
})
