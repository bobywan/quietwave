import { useEffect, useRef, useState } from "react";
import { basculerLecture, creerMoteur, Lecteur, MELANGE_VIDE, type Melange } from "lecteur";
import "lecteur/lecteur.css";
import { brancherMediaSession, signalerLecture } from "./mediaSession";
import { chargerMelange, enregistrerMelange, stockageLocal } from "./persistance";
import { SONS } from "./sons";

export function App() {
  const [melange, setMelange] = useState<Melange>(() => {
    const stockage = stockageLocal();
    return stockage ? chargerMelange(stockage) : MELANGE_VIDE;
  });
  const [erreur, setErreur] = useState("");
  const moteur = useRef<ReturnType<typeof creerMoteur> | null>(null);

  useEffect(() => {
    const nouveau = creerMoteur(SONS);
    moteur.current = nouveau;
    return () => nouveau.fermer();
  }, []);

  useEffect(() => {
    const stockage = stockageLocal();
    if (stockage) enregistrerMelange(stockage, melange);
    moteur.current?.appliquer(melange).then(
      () => setErreur(""),
      () => setErreur("Un son n'a pas pu être chargé. Vérifiez la connexion, puis réessayez."),
    );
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
      {erreur && <p role="alert">{erreur}</p>}
    </main>
  );
}
