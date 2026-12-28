import { useEffect, useRef, useState } from "react";
import { basculerLecture, creerMoteur, Lecteur, MELANGE_VIDE, type Melange } from "lecteur";
import "lecteur/lecteur.css";
import { brancherMediaSession, signalerLecture } from "./mediaSession";
import { chargerMelange, enregistrerMelange, stockageLocal } from "./persistance";
import { SONS } from "./sons";
import { creerSortieMedia } from "./sortieMedia";
import { ecouterBasculer } from "./tauri";

export function App() {
  const [melange, setMelange] = useState<Melange>(() => {
    const stockage = stockageLocal();
    return stockage ? chargerMelange(stockage) : MELANGE_VIDE;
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
        media.play().catch(() => setErreur("La lecture n'a pas pu démarrer. Cliquez sur Lecture."));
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

  return (
    <main>
      <h1>QuietWave</h1>
      <Lecteur sons={SONS} melange={melange} onChange={setMelange} />
      {erreur && <p role="alert">{erreur}</p>}
    </main>
  );
}
