import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"

// Hôtes autorisés par `vite preview` (accès via un nom de domaine / un tunnel).
// Étendre avec FALUCHE_ALLOWED_HOSTS=hote1,hote2 dans .env (sans modifier ce fichier).
const DEFAULT_ALLOWED_HOSTS = [".localhost", ".local", ".ngrok.io", "quizz.afreb.fr"]

export default defineConfig(({ mode }) => {
  // La configuration partagée vit dans le .env racine; l'environnement du processus
  // (Docker) garde la priorité.
  const env = { ...loadEnv(mode, path.resolve(__dirname, ".."), ""), ...process.env }
  const port = Number(env.FRONTEND_PORT) || 3003
  const extraHosts = (env.FALUCHE_ALLOWED_HOSTS ?? "").split(",").map((h) => h.trim()).filter(Boolean)

  return {
    base: "/",
    server: { host: "127.0.0.1", port, strictPort: true },
    preview: {
      host: "127.0.0.1", // surchargé par --host 0.0.0.0 dans le conteneur prod
      port,
      strictPort: true,
      allowedHosts: [...DEFAULT_ALLOWED_HOSTS, ...extraHosts],
    },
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
  }
})
