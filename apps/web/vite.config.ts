import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Tauri attend le serveur sur ce port précis (devUrl).
  server: { port: 5173, strictPort: true },
});
