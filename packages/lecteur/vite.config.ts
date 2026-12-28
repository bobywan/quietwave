import { defineConfig } from "vite";

// Build bibliothèque : React reste fourni par l'application qui importe le lecteur.
export default defineConfig({
  build: {
    lib: { entry: "src/index.ts", formats: ["es"], fileName: "index", cssFileName: "lecteur" },
    rolldownOptions: { external: ["react", "react/jsx-runtime"] },
  },
});
