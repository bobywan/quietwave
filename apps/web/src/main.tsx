import { StrictMode, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

// Boucle de test (bruit doux généré) : remplacée par le lecteur aux tâches suivantes.
function demarrerBoucle(): AudioContext {
  const ctx = new AudioContext();
  const tampon = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const donnees = tampon.getChannelData(0);
  for (let i = 0; i < donnees.length; i++) donnees[i] = (Math.random() * 2 - 1) * 0.1;
  const source = ctx.createBufferSource();
  source.buffer = tampon;
  source.loop = true;
  source.connect(ctx.destination);
  source.start();
  return ctx;
}

function App() {
  const contexte = useRef<AudioContext | null>(null);
  const [enLecture, setEnLecture] = useState(false);
  const [erreur, setErreur] = useState("");

  function basculer() {
    try {
      if (contexte.current) {
        void contexte.current.close();
        contexte.current = null;
      } else {
        contexte.current = demarrerBoucle();
      }
      setEnLecture(contexte.current !== null);
      setErreur("");
    } catch {
      setErreur("Impossible de lancer le son.");
    }
  }

  return (
    <main>
      <h1>QuietWave</h1>
      <button type="button" aria-pressed={enLecture} onClick={basculer}>
        Boucle de test
      </button>
      {erreur && <p role="alert">{erreur}</p>}
    </main>
  );
}

const racine = document.getElementById("racine");
if (!racine) throw new Error("Élément #racine introuvable");
createRoot(racine).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
