import type { ReactNode } from "react";

export type Son = { id: string; nom: string; url: string; icone: ReactNode };
// `sons` : volume (0..1) des seuls sons actifs.
export type Melange = { enLecture: boolean; volumeGeneral: number; sons: Record<string, number> };

export const MELANGE_VIDE: Melange = { enLecture: false, volumeGeneral: 0.8, sons: {} };

// La comparaison écarte aussi NaN, que Web Audio refuse.
const borner = (volume: number): number => (volume > 0 ? Math.min(volume, 1) : 0);

export function basculerSon(m: Melange, id: string, volumeDefaut = 0.5): Melange {
  const { [id]: actif, ...autres } = m.sons;
  if (actif === undefined) {
    // Activer un son lance la lecture : le premier clic doit se faire entendre.
    return { ...m, enLecture: true, sons: { ...autres, [id]: borner(volumeDefaut) } };
  }
  return { ...m, enLecture: m.enLecture && Object.keys(autres).length > 0, sons: autres };
}

export function reglerVolume(m: Melange, id: string, volume: number): Melange {
  return { ...m, sons: { ...m.sons, [id]: borner(volume) } };
}

// Régler un volume lance la lecture s'il reste un son audible, et la coupe sinon.
export function reglerSon(m: Melange, id: string, volume: number): Melange {
  const suivant = reglerVolume(m, id, volume);
  return { ...suivant, enLecture: Object.values(suivant.sons).some((v) => v > 0) };
}

export function reglerVolumeGeneral(m: Melange, volume: number): Melange {
  return { ...m, volumeGeneral: borner(volume) };
}

export function basculerLecture(m: Melange): Melange {
  return { ...m, enLecture: !m.enLecture && Object.keys(m.sons).length > 0 };
}
