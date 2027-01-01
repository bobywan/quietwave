import { useEffect, useRef, useState } from "react";
import { basculerLecture, creerMoteur, MELANGE_VIDE, reglerSon, type Melange } from "./lecteur";
import "./app.css";
import { brancherMediaSession, signalerLecture } from "./mediaSession";
import { chargerMelange, enregistrerMelange, stockageLocal } from "./persistance";
import { SONS } from "./sons";
import { creerSortieMedia } from "./sortieMedia";
import { ecouterBasculer } from "./tauri";

export function App() {
  const [melange, setMelange] = useState<Melange>(() => {
    const stockage = stockageLocal();
    const lu = stockage ? chargerMelange(stockage) : MELANGE_VIDE;
    // Pas de volume général dans l'interface : chaque son règle seul son volume.
    return { ...lu, volumeGeneral: 1 };
  });
  const [erreur, setErreur] = useState("");
  const moteur = useRef<ReturnType<typeof creerMoteur> | null>(null);
  const element = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const sortie = creerSortieMedia();
    const nouveau = creerMoteur(SONS, sortie.ctx, sortie.sortie);
    moteur.current = nouveau;
    element.current = sortie.element;
    return () => {
      nouveau.fermer();
      sortie.element.pause();
      sortie.element.srcObject = null;
      element.current = null;
    };
  }, []);

  useEffect(() => {
    const stockage = stockageLocal();
    if (stockage) enregistrerMelange(stockage, melange);
    moteur.current?.appliquer(melange).then(
      () => setErreur(""),
      () => setErreur("Un son n'a pas pu être chargé. Vérifiez la connexion, puis réessayez."),
    );
    const media = element.current;
    if (media) {
      if (melange.enLecture) {
        media.play().catch(() => setErreur("La lecture n'a pas pu démarrer. Cliquez sur un son."));
      } else {
        media.pause();
      }
    }
  }, [melange]);

  useEffect(
    () =>
      brancherMediaSession({
        lire: () => setMelange((m) => (m.enLecture ? m : basculerLecture(m))),
        pause: () => setMelange((m) => (m.enLecture ? basculerLecture(m) : m)),
      }),
    [],
  );

  useEffect(
    () => ecouterBasculer(() => setMelange((m) => basculerLecture(m))),
    [],
  );

  useEffect(() => signalerLecture(melange.enLecture), [melange.enLecture]);

  function regler(id: string, pourcent: number) {
    setMelange((m) => reglerSon(m, id, pourcent / 100));
  }

  return (
    <main className="qw-page">
      <header className="qw-entete">
        <span className="qw-marque" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
            <path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 2.5-4 5-4" />
          </svg>
        </span>
        <h1 className="qw-nom">QuietWave</h1>
      </header>
      <Horloge />
      {erreur && <p role="alert">{erreur}</p>}
      <ul className="qw-sons">
        {SONS.map((son) => {
          const pourcent = Math.round((melange.sons[son.id] ?? 0) * 100);
          return (
            <li key={son.id} className="qw-son" data-actif={melange.enLecture && pourcent > 0}>
              <span className="qw-icone">{son.icone}</span>
              <input
                className="qw-curseur"
                type="range"
                min={0}
                max={100}
                step={1}
                value={pourcent}
                aria-label={`Volume : ${son.nom}`}
                aria-valuetext={`${pourcent} %`}
                onChange={(e) => regler(son.id, Number(e.target.value))}
              />
            </li>
          );
        })}
      </ul>
    </main>
  );
}

// Date et heure du jour, mises à jour toutes les 15 secondes.
function Horloge() {
  const [maintenant, setMaintenant] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="qw-horloge">
      <div className="qw-date">
        <span className="qw-jour">{maintenant.toLocaleDateString("fr-FR", { weekday: "short" })}</span>
        <span className="qw-jour">{maintenant.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</span>
      </div>
      <time className="qw-heure" dateTime={maintenant.toISOString()}>
        {maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
      </time>
    </div>
  );
}
