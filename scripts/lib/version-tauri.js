// Cale la version de la config Tauri sur un tag (v0.5.1 → 0.5.1), pour que le nom du dmg suive la release.
// Usage : node scripts/lib/version-tauri.js <tag> <fichier tauri.conf.json>
import { readFileSync, writeFileSync } from "node:fs";

const [tag, fichier] = process.argv.slice(2);
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? "") || !fichier) {
	console.error(`Usage : node scripts/lib/version-tauri.js <vX.Y.Z> <fichier>. Reçu : ${tag}`);
	process.exit(1);
}

const config = JSON.parse(readFileSync(fichier, "utf8"));
config.version = tag.slice(1);
writeFileSync(fichier, `${JSON.stringify(config, null, 2)}\n`);
console.log(`Version Tauri : ${config.version}`);
