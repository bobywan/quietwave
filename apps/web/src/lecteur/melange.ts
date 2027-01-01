import type { ReactNode } from "react";

export type Son = { id: string; nom: string; url: string; icone: ReactNode };
// `sons` : volume (0..1) des sons actifs. `volumeGeneral` : coupure générale (0 = muet).
export type Melange = { enLecture: boolean; volumeGeneral: number; sons: Record<string, number> };

export const MELANGE_VIDE: Melange = { enLecture: false, volumeGeneral: 1, sons: {} };

// La comparaison écarte aussi NaN, que Web Audio refuse.
const borner = (volume: number): number => (volume > 0 ? Math.min(volume, 1) : 0);

// Clic sur l'icône d'un son : l'active à volumeDefaut (et lance la lecture), ou le désactive s'il l'est déjà.
export function basculerSon(m: Melange, id: string, volumeDefaut = 0.5): Melange {
  if (id in m.sons) return reglerSon(m, id, 0);
  return { ...m, enLecture: true, sons: { ...m.sons, [id]: borner(volumeDefaut) } };
}

// Régler le volume : au-dessus de zéro, le son est actif ; à zéro, il est retiré.
// La lecture démarre au-dessus de zéro et s'arrête quand plus rien ne sonne.
export function reglerSon(m: Melange, id: string, volume: number): Melange {
  const sons = { ...m.sons };
  delete sons[id];
  const niveau = borner(volume);
  if (niveau > 0) sons[id] = niveau;
  return { ...m, sons, enLecture: Object.values(sons).some((v) => v > 0) };
}

// Coupure générale : coupe ou rétablit tous les sons, sans toucher à leurs volumes.
export function basculerMuet(m: Melange): Melange {
  return { ...m, volumeGeneral: m.volumeGeneral > 0 ? 0 : 1 };
}

export function basculerLecture(m: Melange): Melange {
  return { ...m, enLecture: !m.enLecture && Object.keys(m.sons).length > 0 };
}
