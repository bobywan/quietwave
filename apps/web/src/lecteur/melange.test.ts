import { describe, expect, it } from "vitest";
import {
  MELANGE_VIDE,
  basculerLecture,
  basculerSon,
  reglerSon,
  reglerVolume,
  reglerVolumeGeneral,
} from "./melange";

const pluie = basculerSon(MELANGE_VIDE, "pluie");

describe("basculerSon", () => {
  it("ajoute le son à 0.5 puis le retire", () => {
    expect(pluie.sons).toEqual({ pluie: 0.5 });
    expect(basculerSon(pluie, "pluie").sons).toEqual({});
  });

  it("accepte un volume par défaut, borné à 0..1", () => {
    expect(basculerSon(MELANGE_VIDE, "vent", 0.3).sons).toEqual({ vent: 0.3 });
    expect(basculerSon(MELANGE_VIDE, "vent", 3).sons).toEqual({ vent: 1 });
  });

  it("lance la lecture à l'activation et la coupe au retrait du dernier son", () => {
    expect(pluie.enLecture).toBe(true);
    const deux = basculerSon(pluie, "vent");
    expect(basculerSon(deux, "vent").enLecture).toBe(true);
    expect(basculerSon(pluie, "pluie").enLecture).toBe(false);
  });

  it("ne relance pas la lecture en retirant un son en pause", () => {
    const enPause = basculerLecture(basculerSon(pluie, "vent"));
    expect(basculerSon(enPause, "vent").enLecture).toBe(false);
  });

  it("ne modifie pas le mélange reçu", () => {
    basculerSon(pluie, "vent");
    expect(pluie.sons).toEqual({ pluie: 0.5 });
    expect(MELANGE_VIDE).toEqual({ enLecture: false, volumeGeneral: 0.8, sons: {} });
  });
});

describe("volumes", () => {
  it("borne le volume d'un son à 0..1", () => {
    expect(reglerVolume(pluie, "pluie", 1.4).sons.pluie).toBe(1);
    expect(reglerVolume(pluie, "pluie", -0.2).sons.pluie).toBe(0);
    expect(reglerVolume(pluie, "pluie", Number.NaN).sons.pluie).toBe(0);
    expect(pluie.sons.pluie).toBe(0.5);
  });

  it("borne le volume général sans mettre en pause à 0", () => {
    expect(reglerVolumeGeneral(pluie, 2).volumeGeneral).toBe(1);
    const muet = reglerVolumeGeneral(pluie, 0);
    expect(muet.volumeGeneral).toBe(0);
    expect(muet.enLecture).toBe(pluie.enLecture);
  });
});

describe("reglerSon", () => {
  it("lance la lecture quand un son passe au-dessus de zéro", () => {
    const m = reglerSon(MELANGE_VIDE, "pluie", 0.4);
    expect(m.sons).toEqual({ pluie: 0.4 });
    expect(m.enLecture).toBe(true);
  });

  it("coupe la lecture quand plus aucun son n'est audible", () => {
    expect(reglerSon(pluie, "pluie", 0).enLecture).toBe(false);
  });

  it("garde la lecture tant qu'un autre son est audible", () => {
    const deux = reglerSon(pluie, "vent", 0.3);
    expect(reglerSon(deux, "pluie", 0).enLecture).toBe(true);
  });
});

describe("basculerLecture", () => {
  it("reste en pause sans son actif", () => {
    expect(basculerLecture(MELANGE_VIDE).enLecture).toBe(false);
  });

  it("alterne pause et lecture avec un son actif", () => {
    expect(basculerLecture(pluie).enLecture).toBe(false);
    expect(basculerLecture(basculerLecture(pluie)).enLecture).toBe(true);
  });
});
