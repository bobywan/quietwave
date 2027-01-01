import type { ReactNode } from "react";

export type Son = { id: string; nom: string; url: string; icone: ReactNode };
// `sons` : volume (0..1) des sons audibles. `sourdines` : volume gardé pour les sons coupés.
export type Melange = {
  enLecture: boolean;
  volumeGeneral: number;
  sons: Record<string, number>;
  sourdines: Record<string, number>;
};

export const MELANGE_VIDE: Melange = { enLecture: false, volumeGeneral: 1, sons: {}, sourdines: {} };

// La comparaison écarte aussi NaN, que Web Audio refuse.
const borner = (volume: number): number => (volume > 0 ? Math.min(volume, 1) : 0);

export const estActif = (m: Melange, id: string): boolean => id in m.sons || id in m.sourdines;

// Activer un son (clic sur son icône) : il démarre à volumeDefaut et lance la lecture. Sans effet s'il est déjà actif.
export function basculerSon(m: Melange, id: string, volumeDefaut = 0.5): Melange {
  if (estActif(m, id)) return m;
  return { ...m, enLecture: true, sons: { ...m.sons, [id]: borner(volumeDefaut) } };
}

// Régler le volume : au-dessus de zéro, le son est audible (même s'il était coupé) ; à zéro, il est retiré.
// La lecture suit les sons audibles : elle démarre au-dessus de zéro et s'arrête quand plus rien ne sonne.
export function reglerSon(m: Melange, id: string, volume: number): Melange {
  const sons = { ...m.sons };
  const sourdines = { ...m.sourdines };
  delete sourdines[id];
  delete sons[id];
  const niveau = borner(volume);
  if (niveau > 0) sons[id] = niveau;
  return { ...m, sons, sourdines, enLecture: Object.values(sons).some((v) => v > 0) };
}

// Couper un son actif (picto son) en gardant son volume, ou le rétablir.
export function basculerSourdine(m: Melange, id: string): Melange {
  const sons = { ...m.sons };
  const sourdines = { ...m.sourdines };
  if (id in sons) {
    sourdines[id] = sons[id];
    delete sons[id];
  } else if (id in sourdines) {
    sons[id] = sourdines[id];
    delete sourdines[id];
  }
  return { ...m, sons, sourdines };
}

export function reglerVolumeGeneral(m: Melange, volume: number): Melange {
  return { ...m, volumeGeneral: borner(volume) };
}

export function basculerLecture(m: Melange): Melange {
  const actifs = Object.keys(m.sons).length + Object.keys(m.sourdines).length;
  return { ...m, enLecture: !m.enLecture && actifs > 0 };
}
