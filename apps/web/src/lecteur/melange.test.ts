import { describe, expect, it } from "vitest";
import { MELANGE_VIDE, basculerLecture, basculerMuet, basculerSon, reglerSon } from "./melange";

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

  it("désactive un son déjà actif et coupe la lecture s'il était seul", () => {
    const m = basculerSon(pluie, "pluie");
    expect(m.sons).toEqual({});
    expect(m.enLecture).toBe(false);
  });

  it("ne désactive que le son cliqué", () => {
    const deux = basculerSon(reglerSon(pluie, "vent", 0.3), "pluie");
    expect(deux.sons).toEqual({ vent: 0.3 });
    expect(deux.enLecture).toBe(true);
  });

  it("ne modifie pas le mélange reçu", () => {
    basculerSon(pluie, "vent");
    expect(pluie.sons).toEqual({ pluie: 0.5 });
    expect(MELANGE_VIDE).toEqual({ enLecture: false, volumeGeneral: 1, sons: {} });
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
});

describe("basculerMuet", () => {
  it("coupe tout puis rétablit, sans toucher aux volumes des sons", () => {
    const muet = basculerMuet(pluie);
    expect(muet.volumeGeneral).toBe(0);
    expect(muet.sons).toEqual({ pluie: 0.5 });
    expect(basculerMuet(muet).volumeGeneral).toBe(1);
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
