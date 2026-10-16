import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  //base: '/proxy.php/quizz/', // pour que les <script src="..."> générés dans le build pointent au bon endroit
  /*server: {
    host: "127.0.0.1",
    port: 3000,
    strictPort: true,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
  },*/
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("/node_modules/lucide-react/")) return "icons"
          if (id.includes("/node_modules/i18next/") || id.includes("/node_modules/react-i18next/")) return "i18n"
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts      : ['.localhost', '.local', '.ngrok.io', 'afreb.fr'], // pour que le preview fonctionne sur ngrok
    port: 3003, // le port de prod que ton proxy.php cible
  },
})