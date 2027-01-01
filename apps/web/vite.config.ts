import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "QuietWave",
        short_name: "QuietWave",
        lang: "fr",
        display: "standalone",
        start_url: "/",
        theme_color: "#8E2DE2",
        background_color: "#4A00E0",
        icons: [
          { src: "/icones/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icones/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icones/icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        // Coquille seulement : les sons (plus lourds) ne sont mis en cache qu'à la première écoute.
        globPatterns: ["**/*.{js,css,html,svg,png}"],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/sons\/.+\.m4a$/,
            handler: "CacheFirst",
            options: {
              cacheName: "sons",
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  // Tauri attend le serveur sur ce port précis (devUrl).
  server: { port: 5173, strictPort: true },
  // Les tests du lecteur rendent des composants React : il leur faut un DOM.
  test: { environment: "jsdom" },
});
