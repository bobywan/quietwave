import type { Son } from "lecteur";

// Boucles CC0 du dossier public/sons (voir CREDITS.md). Le format .m4a est lu partout.
const url = (fichier: string) => `${import.meta.env.BASE_URL}sons/${fichier}.m4a`;

export const SONS: Son[] = [
  { id: "pluie", nom: "Pluie", url: url("pluie"), icone: "🌧️" },
  { id: "orage", nom: "Orage", url: url("orage"), icone: "⛈️" },
  { id: "vent", nom: "Vent", url: url("vent"), icone: "🍃" },
  { id: "foret", nom: "Forêt", url: url("foret"), icone: "🌲" },
  { id: "oiseaux", nom: "Oiseaux", url: url("oiseaux"), icone: "🐦" },
  { id: "vagues", nom: "Vagues", url: url("vagues"), icone: "🌊" },
  { id: "riviere", nom: "Rivière", url: url("riviere"), icone: "💧" },
  { id: "feu", nom: "Feu", url: url("feu"), icone: "🔥" },
];
