// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { MELANGE_VIDE, type Melange } from "./lecteur";
import { chargerMelange, enregistrerMelange } from "./persistance";
import { SONS } from "./sons";

const CLE = "quietwave:melange";
const [premier, second] = SONS.map((son) => son.id);

describe("persistance du mélange", () => {
  beforeEach(() => localStorage.clear());

  it("JSON invalide : mélange vide, sans exception", () => {
    localStorage.setItem(CLE, "{pas du json");
    expect(chargerMelange(localStorage)).toEqual(MELANGE_VIDE);
  });

  it("aucune donnée : mélange vide", () => {
    expect(chargerMelange(localStorage)).toEqual(MELANGE_VIDE);
  });

  it("id de son inconnu : ignoré", () => {
    localStorage.setItem(CLE, JSON.stringify({ sons: { inconnu: 0.4, [premier]: 0.3 } }));
    expect(chargerMelange(localStorage).sons).toEqual({ [premier]: 0.3 });
  });

  it("volume hors bornes : borné à 1", () => {
    localStorage.setItem(CLE, JSON.stringify({ sons: { [premier]: 3 }, volumeGeneral: 7 }));
    const m = chargerMelange(localStorage);
    expect(m.sons[premier]).toBe(1);
    expect(m.volumeGeneral).toBe(1);
  });

  it("aller-retour : le mélange relu est identique", () => {
    const m: Melange = { enLecture: false, volumeGeneral: 0.6, sons: { [premier]: 0.2, [second]: 0.9 } };
    enregistrerMelange(localStorage, m);
    expect(chargerMelange(localStorage)).toEqual(m);
  });

  it("enLecture n'est jamais restauré à vrai (pas d'autoplay)", () => {
    enregistrerMelange(localStorage, { enLecture: true, volumeGeneral: 0.8, sons: { [premier]: 0.5 } });
    expect(chargerMelange(localStorage).enLecture).toBe(false);
  });
});
