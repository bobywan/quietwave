import { describe, expect, it } from "vitest";
import {
  MELANGE_VIDE,
  basculerLecture,
  basculerSon,
  basculerSourdine,
  reglerSon,
  reglerVolumeGeneral,
} from "./melange";

const pluie = basculerSon(MELANGE_VIDE, "pluie");

describe("basculerSon", () => {
  it("active un son à 0.5 et lance la lecture", () => {
    expect(pluie.sons).toEqual({ pluie: 0.5 });
    expect(pluie.enLecture).toBe(true);
  });

  it("accepte un volume par défaut, borné à 0..1", () => {
    expect(basculerSon(MELANGE_VIDE, "vent", 0.3).sons).toEqual({ vent: 0.3 });
    expect(basculerSon(MELANGE_VIDE, "vent", 3).sons).toEqual({ vent: 1 });
  });

  it("ne change rien sur un son déjà actif", () => {
    expect(basculerSon(pluie, "pluie")).toBe(pluie);
    expect(basculerSon(pluie, "pluie").sons).toEqual({ pluie: 0.5 });
  });

  it("ne relance pas la lecture sur un son déjà actif mis en pause", () => {
    const enPause = basculerLecture(pluie);
    expect(basculerSon(enPause, "pluie").enLecture).toBe(false);
  });

  it("ne modifie pas le mélange reçu", () => {
    basculerSon(pluie, "vent");
    expect(pluie.sons).toEqual({ pluie: 0.5 });
    expect(MELANGE_VIDE).toEqual({ enLecture: false, volumeGeneral: 1, sons: {}, sourdines: {} });
  });
});

describe("reglerSon", () => {
  it("lance la lecture quand un son passe au-dessus de zéro", () => {
    const m = reglerSon(MELANGE_VIDE, "pluie", 0.4);
    expect(m.sons).toEqual({ pluie: 0.4 });
    expect(m.enLecture).toBe(true);
  });

  it("borne le volume à 0..1, NaN compris", () => {
    expect(reglerSon(MELANGE_VIDE, "pluie", 1.4).sons.pluie).toBe(1);
    expect(reglerSon(MELANGE_VIDE, "pluie", -0.2).sons).toEqual({});
    expect(reglerSon(MELANGE_VIDE, "pluie", Number.NaN).sons).toEqual({});
  });

  it("retire le son et coupe la lecture quand il tombe à zéro et qu'il est seul", () => {
    const m = reglerSon(pluie, "pluie", 0);
    expect(m.sons).toEqual({});
    expect(m.enLecture).toBe(false);
  });

  it("garde la lecture tant qu'un autre son est audible", () => {
    const deux = reglerSon(pluie, "vent", 0.3);
    expect(reglerSon(deux, "pluie", 0).enLecture).toBe(true);
  });

  it("rétablit un son coupé quand on bouge son curseur", () => {
    const coupe = basculerSourdine(pluie, "pluie");
    const m = reglerSon(coupe, "pluie", 0.2);
    expect(m.sons).toEqual({ pluie: 0.2 });
    expect(m.sourdines).toEqual({});
  });
});

describe("basculerSourdine", () => {
  it("coupe un son actif en gardant son volume", () => {
    const coupe = basculerSourdine(pluie, "pluie");
    expect(coupe.sons).toEqual({});
    expect(coupe.sourdines).toEqual({ pluie: 0.5 });
  });

  it("rétablit le son à son volume d'avant la coupure", () => {
    expect(basculerSourdine(basculerSourdine(pluie, "pluie"), "pluie").sons).toEqual({ pluie: 0.5 });
  });

  it("ne fait rien sur un son inactif", () => {
    expect(basculerSourdine(MELANGE_VIDE, "pluie")).toEqual(MELANGE_VIDE);
  });
});

describe("volume général", () => {
  it("borne le volume général sans mettre en pause à 0", () => {
    expect(reglerVolumeGeneral(pluie, 2).volumeGeneral).toBe(1);
    const muet = reglerVolumeGeneral(pluie, 0);
    expect(muet.volumeGeneral).toBe(0);
    expect(muet.enLecture).toBe(pluie.enLecture);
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

  it("reprend la lecture même si tous les sons actifs sont coupés", () => {
    const coupe = basculerLecture(basculerSourdine(pluie, "pluie"));
    expect(coupe.enLecture).toBe(false);
    expect(basculerLecture(coupe).enLecture).toBe(true);
  });
});
