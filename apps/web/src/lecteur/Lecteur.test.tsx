// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Lecteur } from "./Lecteur";
import { basculerLecture, basculerSon, MELANGE_VIDE, reglerVolume, reglerVolumeGeneral, type Son } from "./melange";

const sons: Son[] = [
  { id: "pluie", nom: "Pluie", url: "/pluie.ogg", icone: "P" },
  { id: "vent", nom: "Vent", url: "/vent.ogg", icone: "V" },
];
const melange = basculerSon(MELANGE_VIDE, "pluie");

function monter(m = melange) {
  const onChange = vi.fn();
  render(<Lecteur sons={sons} melange={m} onChange={onChange} />);
  return onChange;
}

afterEach(cleanup);

describe("Lecteur", () => {
  it("bascule un son avec un bouton aria-pressed", () => {
    const onChange = monter();
    expect(screen.getByRole("button", { name: "Pluie" }).getAttribute("aria-pressed")).toBe("true");
    const vent = screen.getByRole("button", { name: "Vent" });
    expect(vent.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(vent);
    expect(onChange).toHaveBeenCalledWith(basculerSon(melange, "vent"));
  });

  it("règle le volume d'un son actif, sans curseur pour un son coupé", () => {
    const onChange = monter();
    expect(screen.queryByRole("slider", { name: "Volume : Vent" })).toBeNull();
    fireEvent.change(screen.getByRole("slider", { name: "Volume : Pluie" }), { target: { value: "0.2" } });
    expect(onChange).toHaveBeenCalledWith(reglerVolume(melange, "pluie", 0.2));
  });

  it("règle le volume général", () => {
    const onChange = monter();
    fireEvent.change(screen.getByRole("slider", { name: "Volume général" }), { target: { value: "0.3" } });
    expect(onChange).toHaveBeenCalledWith(reglerVolumeGeneral(melange, 0.3));
  });

  it("étiquette le bouton « Pause » en lecture", () => {
    const onChange = monter();
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(onChange).toHaveBeenCalledWith(basculerLecture(melange));
  });

  it("étiquette « Lecture » à l'arrêt et explique pourquoi il est inactif sans son", () => {
    const onChange = monter(MELANGE_VIDE);
    const bouton = screen.getByRole("button", { name: "Lecture" });
    expect(bouton.getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("Choisissez un son pour lancer la lecture.")).toBeTruthy();
    fireEvent.click(bouton);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("atteint tous les contrôles à la tabulation", async () => {
    monter();
    const attendus = [
      screen.getByRole("button", { name: "Pause" }),
      screen.getByRole("slider", { name: "Volume général" }),
      screen.getByRole("button", { name: "Pluie" }),
      screen.getByRole("slider", { name: "Volume : Pluie" }),
      screen.getByRole("button", { name: "Vent" }),
    ];
    const utilisateur = userEvent.setup();
    for (const controle of attendus) {
      await utilisateur.tab();
      expect(document.activeElement).toBe(controle);
    }
  });

  it("signale une liste de sons vide", () => {
    render(<Lecteur sons={[]} melange={MELANGE_VIDE} onChange={vi.fn()} />);
    expect(screen.getByText("Aucun son disponible.")).toBeTruthy();
  });
});
