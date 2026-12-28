import { useEffect, useRef, useState } from "react";
import { basculerLecture, creerMoteur, Lecteur, type Melange } from "lecteur";
import "lecteur/lecteur.css";
import { brancherMediaSession, signalerLecture } from "./mediaSession";
import { chargerMelange, enregistrerMelange } from "./persistance";
import { SONS } from "./sons";

export function App() {
  const [melange, setMelange] = useState<Melange>(() => chargerMelange(localStorage));
  const moteur = useRef<ReturnType<typeof creerMoteur> | null>(null);

  useEffect(() => {
    const nouveau = creerMoteur(SONS);
    moteur.current = nouveau;
    return () => nouveau.fermer();
  }, []);

  useEffect(() => {
    void moteur.current?.appliquer(melange);
    enregistrerMelange(localStorage, melange);
  }, [melange]);

  useEffect(
    () =>
      brancherMediaSession({
        lire: () => setMelange((m) => (m.enLecture ? m : basculerLecture(m))),
        pause: () => setMelange((m) => (m.enLecture ? basculerLecture(m) : m)),
      }),
    [],
  );

  useEffect(() => signalerLecture(melange.enLecture), [melange.enLecture]);

  return (
    <main>
      <h1>QuietWave</h1>
      <Lecteur sons={SONS} melange={melange} onChange={setMelange} />
    </main>
  );
}
