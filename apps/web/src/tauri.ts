// Pont vers l'app de bureau. Hors Tauri (navigateur, PWA), ne fait rien.
const BASCULER = "basculer-lecture";

export function ecouterBasculer(basculer: () => void): () => void {
  if (!("__TAURI_INTERNALS__" in window)) return () => {};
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
