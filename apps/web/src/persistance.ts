import { basculerSon, MELANGE_VIDE, reglerVolumeGeneral, type Melange } from "./lecteur";
import { SONS } from "./sons";

const CLE = "quietwave:melange";

// Lire localStorage peut lever une SecurityError (cookies refusés) : on renvoie null.
export function stockageLocal(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

// Donnée lue du stockage : on la valide ici, champ par champ, sans jamais lever d'exception.
export function chargerMelange(stockage: Storage): Melange {
  let brut: unknown;
  try {
    brut = JSON.parse(stockage.getItem(CLE) ?? "null");
  } catch {
    return MELANGE_VIDE;
  }
  if (typeof brut !== "object" || brut === null) return MELANGE_VIDE;

  const champs = new Map<string, unknown>(Object.entries(brut));
  let melange = MELANGE_VIDE;
  const general = champs.get("volumeGeneral");
  if (typeof general === "number" && Number.isFinite(general)) {
    melange = reglerVolumeGeneral(melange, general);
  }
  const sons = champs.get("sons");
  if (typeof sons === "object" && sons !== null) {
    for (const [id, volume] of Object.entries(sons)) {
      if (!SONS.some((son) => son.id === id)) continue;
      if (typeof volume !== "number" || !Number.isFinite(volume)) continue;
      melange = basculerSon(melange, id, volume);
    }
  }
  // Jamais de lecture au chargement : l'autoplay est bloqué par les navigateurs.
  return { ...melange, enLecture: false };
}

export function enregistrerMelange(stockage: Storage, m: Melange): void {
  try {
    stockage.setItem(CLE, JSON.stringify({ volumeGeneral: m.volumeGeneral, sons: m.sons }));
  } catch {
    // Stockage plein ou refusé (mode privé) : le mélange reste en mémoire pour cette session.
  }
}
