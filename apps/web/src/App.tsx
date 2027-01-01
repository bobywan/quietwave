import { useEffect, useRef, useState } from "react";
import { HomeScreenBanner } from "sur-lecran";
import {
  basculerLecture,
  basculerMuet,
  basculerSon,
  creerMoteur,
  MELANGE_VIDE,
  type Melange,
  reglerSon,
} from "./lecteur";
import "./reset.css";
import "./app.css";
import { brancherMediaSession, signalerLecture } from "./mediaSession";
import { Icone, SONS } from "./sons";
import { creerSortieMedia } from "./sortieMedia";
import { ecouterBasculer, estBureau } from "./tauri";

// Dernière version publiée (dmg, exe) : la page des releases liste les deux systèmes.
const TELECHARGEMENT = "https://github.com/bobywan/quietwave/releases/latest";
// Le dmg est compilé pour Apple Silicon uniquement.
const TELECHARGEMENTS = [
  { plateforme: "Mac", detail: "Apple Silicon, .dmg" },
  { plateforme: "Windows", detail: "Installeur, .exe" },
];
const PICTO_TELECHARGER = [
  "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
  "M7 10l5 5 5-5",
  "M12 15V3",
];

// Tracés Heroicons (style outline, 24 px) des pictos de contrôle.
const PICTO_SON = [
  "M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z",
];
const PICTO_SON_COUPE = [
  "M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z",
];
const PICTO_LECTURE = [
  "M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z",
];
const PICTO_PAUSE = ["M15.75 5.25v13.5m-7.5-13.5v13.5"];

export function App() {
  const [melange, setMelange] = useState<Melange>(MELANGE_VIDE);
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

  useEffect(() => ecouterBasculer(() => setMelange((m) => basculerLecture(m))), []);

  useEffect(() => signalerLecture(melange.enLecture), [melange.enLecture]);

  function regler(id: string, pourcent: number) {
    setMelange((m) => reglerSon(m, id, pourcent / 100));
  }

  return (
    <main className="qw-page">
      <header className="qw-header">
        <span className="qw-logo" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width={24}
            height={24}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
          >
            <title>QuietWave</title>
            <path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 2.5-4 5-4" />
          </svg>
        </span>
        <h1 className="qw-name">QuietWave</h1>
        <div className="qw-controls">
          <button
            type="button"
            className="qw-button"
            aria-label={melange.volumeGeneral > 0 ? "Couper le son" : "Réactiver le son"}
            onClick={() => setMelange((m) => basculerMuet(m))}
          >
            <Icone traces={melange.volumeGeneral > 0 ? PICTO_SON : PICTO_SON_COUPE} />
          </button>
          <button
            type="button"
            className="qw-button"
            aria-label={melange.enLecture ? "Mettre en pause" : "Reprendre la lecture"}
            disabled={Object.keys(melange.sons).length === 0}
            onClick={() => setMelange((m) => basculerLecture(m))}
          >
            <Icone traces={melange.enLecture ? PICTO_PAUSE : PICTO_LECTURE} />
          </button>
        </div>
      </header>

      <Clock />

      {erreur && <p role="alert">{erreur}</p>}

      <ul className="qw-sounds">
        {SONS.map((son) => {
          const actif = son.id in melange.sons;
          const pourcent = Math.round((melange.sons[son.id] ?? 0) * 100);
          return (
            <li
              key={son.id}
              className="qw-sound"
              data-active={melange.enLecture && actif && melange.volumeGeneral > 0}
            >
              <button
                type="button"
                className="qw-icon"
                aria-label={`${actif ? "Désactiver" : "Activer"} : ${son.nom}`}
                onClick={() => setMelange((m) => basculerSon(m, son.id))}
              >
                {son.icone}
              </button>

              <input
                className="qw-slider"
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

      {!estBureau() && (
        <section className="qw-downloads" aria-labelledby="qw-downloads-title">
          <h2 id="qw-downloads-title" className="qw-downloads-title">
            Télécharger l'application
          </h2>
          <ul className="qw-downloads-list">
            {TELECHARGEMENTS.map((cible) => (
              <li key={cible.plateforme}>
                <a className="qw-download" href={TELECHARGEMENT} rel="noreferrer">
                  <Icone traces={PICTO_TELECHARGER} />
                  <span>
                    Pour {cible.plateforme}
                    <span className="qw-download-detail">{cible.detail}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <footer className="qw-footer">
        <span>
          © 2027 QuietWave · <a href="https://github.com/bobywan">github.com/bobywan</a>
        </span>
      </footer>

      <HomeScreenBanner appName="QuietWave" unstyled className="qw-install" />
    </main>
  );
}

// Date et heure du jour, mises à jour toutes les 15 secondes.
function Clock() {
  const [maintenant, setMaintenant] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setMaintenant(new Date()), 15_000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="qw-clock">
      <div className="qw-date">
        <span className="qw-day">
          {maintenant.toLocaleDateString("fr-FR", { weekday: "short" })}
        </span>
        <span className="qw-day">
          {maintenant.toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
        </span>
      </div>
      <time className="qw-hour" dateTime={maintenant.toISOString()}>
        {maintenant.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
      </time>
    </div>
  );
}
