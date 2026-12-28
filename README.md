# QuietWave

Sons d'ambiance nature à mixer : une PWA (dans le navigateur, installable, utilisable hors ligne) et une app de bureau (Tauri) qui reste dans la barre des menus.

## Installer

Télécharger les installeurs depuis la page [Releases](https://github.com/bobywan/quietwave/releases) :

- **Mac** : `QuietWave_<version>_aarch64.dmg` (Apple silicon). Les installeurs ne sont pas signés : macOS peut refuser l'ouverture. Clic droit sur l'app, puis **Ouvrir**. Si macOS dit que l'app est endommagée, lancer dans un terminal : `xattr -dr com.apple.quarantine /Applications/QuietWave.app`.
- **Windows** : `QuietWave_<version>_x64-setup.exe`. SmartScreen peut afficher une alerte : **Informations complémentaires**, puis **Exécuter quand même**.

## Utiliser

- Choisir un ou plusieurs sons, régler leur volume et le volume général.
- Le mélange est gardé d'une visite à l'autre.
- Dans l'app de bureau : fermer la fenêtre la cache, le son continue. L'icône de barre permet la lecture / pause (clic gauche) et le menu (clic droit : Ouvrir, Lancer au démarrage, Quitter). La touche Lecture / Pause du clavier est aussi reconnue, sauf si macOS la refuse.

## Développer

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

## Sons

Les boucles viennent de sources CC0 : voir [apps/web/public/sons/CREDITS.md](apps/web/public/sons/CREDITS.md).
