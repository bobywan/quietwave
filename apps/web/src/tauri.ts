// Pont vers l'app de bureau. Hors Tauri (navigateur, PWA), ne fait rien.
const BASCULER = "basculer-lecture";

// Vrai dans l'app de bureau : la page n'y propose pas de téléchargement.
export function estBureau(): boolean {
  return "__TAURI_INTERNALS__" in window;
}

export function ecouterBasculer(basculer: () => void): () => void {
  if (!estBureau()) return () => {};
  let retirer: (() => void) | undefined;
  let annule = false;
  void import("@tauri-apps/api/event").then(({ listen }) =>
    listen(BASCULER, basculer).then((f) => {
      if (annule) f();
      else retirer = f;
    }),
  );
  return () => {
    annule = true;
    retirer?.();
  };
}
