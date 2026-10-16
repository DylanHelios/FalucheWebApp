import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

export default defineConfig({
  //base: '/proxy.php/quizz/', // pour que les <script src="..."> générés dans le build pointent au bon endroit
  plugins: [react(), tailwindcss()],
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