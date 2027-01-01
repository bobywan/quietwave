# Contribuer à QuietWave

Ce guide sert aux personnes comme aux assistants IA. Pour ce qu'est l'app et comment l'utiliser, voir le [README](README.md).

## Installation

Prérequis : Node (version dans `.nvmrc`), pnpm (version dans `packageManager`), et pour l'app de bureau, Rust (`rustup`) et les dépendances Tauri de votre système.

```bash
pnpm install
```

## Commandes

| Commande                                 | Ce qu'elle fait                                               |
| ---------------------------------------- | ------------------------------------------------------------- |
| `pnpm dev`                               | Serveur de dev de la PWA (http://localhost:5173)              |
| `pnpm build`                             | Vérifie les types, puis construit la PWA                      |
| `pnpm --filter desktop exec tauri dev`   | App de bureau en dev (le serveur de la PWA démarre tout seul) |
| `pnpm --filter desktop exec tauri build` | Installeur de bureau (`.dmg` sur Mac, `.exe` sur Windows)     |
| `pnpm -r test`                           | Tests de la PWA (lecteur inclus)                              |
| `pnpm test:release`                      | Tests des scripts de version                                  |
| `pnpm release:plan`                      | Liste les tags de version à venir, sans rien poser            |

## Structure

- `apps/web/src/lecteur` : le composant du mélange, le moteur Web Audio et les fonctions pures (`melange.ts`). Reçoit tout par props.
- `apps/web` : la PWA (Vite, React). Gère la persistance, les sons, la Media Session et le pont vers Tauri.
- `apps/desktop/src-tauri` : l'app de bureau (Tauri 2) : icône de barre, démarrage automatique, touche multimédia.
- `scripts/` et `test/` : calcul des versions et des notes de release.

## Conventions

- **Commits** : `type(portée): description`, en français, à l'impératif. `feat` = version mineure ; `fix`, `perf`, `refactor`, `revert` = correctif ; `type!:` ou `BREAKING CHANGE:` = majeure. `docs`, `test`, `ci`, `chore`, `style`, `build` seuls ne créent pas de version.
- **Branches et PR** : une branche par sujet (`feat/…`, `fix/…`), une PR vers `main`. La CI doit être verte avant le merge.
- **Versions** : posées automatiquement après le merge sur `main`, jamais à la main. Ne pas poser ni pousser de tag à la main.
- **Données externes** : validées à leur entrée (voir `apps/web/src/persistance.ts`).

## Tests

Les tests sont dans `apps/web/src` (fichiers `*.test.ts`). Une logique non triviale doit avoir un test.

## Contributeurs

- Boby, auteur du projet.
- Claude (Anthropic), assistant IA.
