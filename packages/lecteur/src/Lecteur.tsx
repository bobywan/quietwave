import { useId, type CSSProperties } from "react";
import {
  basculerLecture,
  basculerSon,
  reglerVolume,
  reglerVolumeGeneral,
  type Melange,
  type Son,
} from "./melange";
import "./lecteur.css";

type Props = { sons: Son[]; melange: Melange; onChange(m: Melange): void };

function Curseur({ etiquette, volume, onVolume }: { etiquette: string; volume: number; onVolume(v: number): void }) {
  return (
    <input
      type="range"
      min="0"
      max="1"
      step="0.05"
      aria-label={etiquette}
      aria-valuetext={`${Math.round(volume * 100)} %`}
      value={volume}
      onChange={(e) => onVolume(e.target.valueAsNumber)}
    />
  );
}

export function Lecteur({ sons, melange, onChange }: Props) {
  const idAide = useId();
  const vide = Object.keys(melange.sons).length === 0;

  if (sons.length === 0) return <p className="qw">Aucun son disponible.</p>;

  return (
    <div className="qw">
      <div className="qw-barre">
        {/* aria-disabled plutôt que disabled : le bouton reste atteignable au clavier. */}
        <button
          type="button"
          className="qw-lecture"
          aria-disabled={vide}
          aria-describedby={vide ? idAide : undefined}
          onClick={() => vide || onChange(basculerLecture(melange))}
        >
          {melange.enLecture ? "Pause" : "Lecture"}
        </button>
        <label className="qw-general">
          Volume général
          <Curseur
            etiquette="Volume général"
            volume={melange.volumeGeneral}
            onVolume={(v) => onChange(reglerVolumeGeneral(melange, v))}
          />
        </label>
        {vide && (
          <p id={idAide} className="qw-aide">
            Choisissez un son pour lancer la lecture.
          </p>
        )}
      </div>
      <ul className="qw-sons">
        {sons.map((son) => {
          const volume = melange.sons[son.id];
          return (
            // La hauteur de l'eau dans la tuile suit le volume du son.
            <li key={son.id} className="qw-son" style={{ "--qw-niveau": volume ?? 0 } as CSSProperties}>
              <button type="button" aria-pressed={volume !== undefined} onClick={() => onChange(basculerSon(melange, son.id))}>
                <span className="qw-icone" aria-hidden="true">
                  {son.icone}
                </span>
                {son.nom}
              </button>
              {volume !== undefined && (
                <Curseur
                  etiquette={`Volume : ${son.nom}`}
                  volume={volume}
                  onVolume={(v) => onChange(reglerVolume(melange, son.id, v))}
                />
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
