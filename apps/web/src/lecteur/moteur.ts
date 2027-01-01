import type { Melange, Son } from "./melange";

// Constante de temps (s) des rampes de volume, pour éviter les clics.
const LISSAGE = 0.05;

// `sortie` : où va le son. Par défaut, les haut-parleurs ; l'app peut le router vers un élément audio.
export function creerMoteur(
  sons: Son[],
  ctx: AudioContext = new AudioContext(),
  sortie: AudioNode = ctx.destination,
) {
  const parId = new Map(sons.map((son) => [son.id, son]));
  const buffers = new Map<string, Promise<AudioBuffer>>();
  const actifs = new Map<string, { source: AudioBufferSourceNode; gain: GainNode }>();
  const general = ctx.createGain();
  general.connect(sortie);
  let voulu: Melange["sons"] = {};
  let ferme = false;

  const viser = (gain: GainNode, volume: number) =>
    gain.gain.setTargetAtTime(volume, ctx.currentTime, LISSAGE);

  function charger(son: Son): Promise<AudioBuffer> {
    let buffer = buffers.get(son.id);
    if (!buffer) {
      buffer = fetch(son.url).then(async (reponse) => {
        if (!reponse.ok) throw new Error(`Son « ${son.id} » introuvable (${reponse.status})`);
        return ctx.decodeAudioData(await reponse.arrayBuffer());
      });
      // Un échec ne reste pas en cache : le prochain appel réessaie.
      buffer.catch(() => buffers.delete(son.id));
      buffers.set(son.id, buffer);
    }
    return buffer;
  }

  function arreter(id: string) {
    const noeuds = actifs.get(id);
    if (!noeuds) return;
    // shortcut: coupure nette, ajouter un fondu si elle fait un clic audible.
    noeuds.source.stop();
    noeuds.source.disconnect();
    noeuds.gain.disconnect();
    actifs.delete(id);
  }

  async function activer(son: Son): Promise<void> {
    const buffer = await charger(son);
    // Le mélange a pu changer pendant le chargement : seul le dernier demandé compte.
    const volume = voulu[son.id];
    if (ferme || volume === undefined) return;
    let noeuds = actifs.get(son.id);
    if (!noeuds) {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain);
      gain.connect(general);
      source.start();
      noeuds = { source, gain };
      actifs.set(son.id, noeuds);
    }
    viser(noeuds.gain, volume);
  }

  return {
    async appliquer(m: Melange): Promise<void> {
      if (ferme) return;
      voulu = m.sons;
      // Jamais attendu : sans geste de l'utilisateur, resume() peut rester en suspens.
      (m.enLecture ? ctx.resume() : ctx.suspend()).catch((erreur: unknown) =>
        console.warn("Lecture ou pause refusée", erreur),
      );
      viser(general, m.volumeGeneral);
      for (const id of actifs.keys()) if (!Object.hasOwn(voulu, id)) arreter(id);
      await Promise.all(
        Object.keys(voulu).map((id) => {
          const son = parId.get(id);
          return son && activer(son);
        }),
      );
    },

    fermer(): void {
      if (ferme) return;
      ferme = true;
      for (const id of actifs.keys()) arreter(id);
      ctx.close().catch((erreur: unknown) => console.warn("Fermeture audio refusée", erreur));
    },
  };
}
