import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MELANGE_VIDE, type Melange, type Son } from "./melange";
import { creerMoteur } from "./moteur";

const noeudGain = () => ({
  gain: { value: 1, setTargetAtTime: vi.fn() },
  connect: vi.fn(),
  disconnect: vi.fn(),
});

const noeudSource = () => ({
  buffer: null,
  loop: false,
  connect: vi.fn(),
  disconnect: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
});

function contexteFactice() {
  const gains: ReturnType<typeof noeudGain>[] = [];
  const sources: ReturnType<typeof noeudSource>[] = [];
  const ctx = {
    state: "suspended",
    currentTime: 0,
    destination: {},
    resume: vi.fn(async () => {}),
    suspend: vi.fn(async () => {}),
    close: vi.fn(async () => {}),
    decodeAudioData: vi.fn(async () => ({})),
    createGain: () => {
      const n = noeudGain();
      gains.push(n);
      return n;
    },
    createBufferSource: () => {
      const n = noeudSource();
      sources.push(n);
      return n;
    },
  };
  return { ctx, gains, sources };
}

const sons: Son[] = [
  { id: "pluie", nom: "Pluie", url: "/pluie.m4a", icone: "p" },
  { id: "vent", nom: "Vent", url: "/vent.m4a", icone: "v" },
];

const melange = (partiel: Partial<Melange>): Melange => ({ ...MELANGE_VIDE, ...partiel });

const repondre = async () => ({
  ok: true,
  status: 200,
  arrayBuffer: async () => new ArrayBuffer(8),
});
const telecharger = vi.fn(repondre);
let faux: ReturnType<typeof contexteFactice>;

beforeEach(() => {
  faux = contexteFactice();
  telecharger.mockReset().mockImplementation(repondre);
  vi.stubGlobal("fetch", telecharger);
  // Le factice passe par le constructeur global : l'injection reste typée, sans conversion forcée.
  // biome-ignore lint/complexity/useArrowFunction: le constructeur est appelé avec new, une fonction fléchée ne le permet pas.
  vi.stubGlobal("AudioContext", function () {
    return faux.ctx;
  });
});

afterEach(() => vi.unstubAllGlobals());

const moteur = () => creerMoteur(sons, new AudioContext());

describe("creerMoteur", () => {
  it("crée une source en boucle et un gain par son actif, derrière le gain général", async () => {
    await moteur().appliquer(melange({ volumeGeneral: 0.6, sons: { pluie: 0.5, vent: 0.2 } }));
    const [general, ...gains] = faux.gains;
    expect(general.connect).toHaveBeenCalledWith(faux.ctx.destination);
    expect(general.gain.setTargetAtTime).toHaveBeenLastCalledWith(0.6, 0, expect.any(Number));
    expect(faux.sources).toHaveLength(2);
    expect(gains).toHaveLength(2);
    for (const [i, source] of faux.sources.entries()) {
      expect(source.loop).toBe(true);
      expect(source.start).toHaveBeenCalledOnce();
      expect(source.connect).toHaveBeenCalledWith(gains[i]);
      expect(gains[i].connect).toHaveBeenCalledWith(general);
    }
  });

  it("ne crée qu'une source par son pour deux appels sans attente", async () => {
    const m = moteur();
    await Promise.all([
      m.appliquer(melange({ sons: { pluie: 0.5 } })),
      m.appliquer(melange({ sons: { pluie: 0.9 } })),
    ]);
    expect(faux.sources).toHaveLength(1);
    expect(faux.gains[1].gain.setTargetAtTime).toHaveBeenLastCalledWith(0.9, 0, expect.any(Number));
    expect(telecharger).toHaveBeenCalledOnce();
    expect(faux.ctx.decodeAudioData).toHaveBeenCalledOnce();
  });

  it("ne démarre pas un son retiré pendant son chargement", async () => {
    const m = moteur();
    await Promise.all([m.appliquer(melange({ sons: { pluie: 0.5 } })), m.appliquer(melange({}))]);
    expect(faux.sources).toHaveLength(0);
  });

  it("reprend le contexte en lecture et le suspend en pause", async () => {
    const m = moteur();
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    expect(faux.ctx.resume).not.toHaveBeenCalled();
    expect(faux.ctx.suspend).toHaveBeenCalledOnce();
    const attente = m.appliquer(melange({ enLecture: true, sons: { pluie: 0.5 } }));
    // Avant tout await, pour rester dans le geste de l'utilisateur.
    expect(faux.ctx.resume).toHaveBeenCalledOnce();
    await attente;
  });

  it("ne bloque pas quand la reprise reste en attente (autoplay bloqué)", async () => {
    faux.ctx.resume.mockImplementation(() => new Promise<void>(() => {}));
    await moteur().appliquer(melange({ enLecture: true, sons: { pluie: 0.5 } }));
    expect(faux.sources).toHaveLength(1);
  });

  it("arrête et déconnecte un son retiré", async () => {
    const m = moteur();
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    await m.appliquer(melange({}));
    expect(faux.sources[0].stop).toHaveBeenCalledOnce();
    expect(faux.sources[0].disconnect).toHaveBeenCalledOnce();
    expect(faux.gains[1].disconnect).toHaveBeenCalledOnce();
  });

  it("ne télécharge pas de nouveau un son réactivé", async () => {
    const m = moteur();
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    await m.appliquer(melange({}));
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    expect(faux.sources).toHaveLength(2);
    expect(telecharger).toHaveBeenCalledOnce();
  });

  it("signale un son introuvable puis réessaie au passage suivant", async () => {
    telecharger.mockResolvedValueOnce({ ...(await repondre()), ok: false, status: 404 });
    const m = moteur();
    await expect(m.appliquer(melange({ sons: { pluie: 0.5 } }))).rejects.toThrow("404");
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    expect(faux.sources).toHaveLength(1);
  });

  it("ignore un identifiant inconnu", async () => {
    await moteur().appliquer(melange({ sons: { disparu: 0.5 } }));
    expect(faux.sources).toHaveLength(0);
  });

  it("à la fermeture, arrête les sons, ferme le contexte une fois et ignore la suite", async () => {
    const m = moteur();
    await m.appliquer(melange({ sons: { pluie: 0.5 } }));
    m.fermer();
    m.fermer();
    await m.appliquer(melange({ enLecture: true, sons: { vent: 0.5 } }));
    expect(faux.sources).toHaveLength(1);
    expect(faux.sources[0].stop).toHaveBeenCalledOnce();
    expect(faux.ctx.close).toHaveBeenCalledOnce();
    expect(faux.ctx.resume).not.toHaveBeenCalled();
  });
});
