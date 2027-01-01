import type { Son } from "./lecteur";

// Boucles CC0 du dossier public/sons (voir CREDITS.md). Le format .m4a est lu partout.
const url = (fichier: string) => `${import.meta.env.BASE_URL}sons/${fichier}.m4a`;

// Icône en trait de 24 px : les tracés sont des chemins SVG (Lucide pour les sons, Heroicons pour les contrôles).
export function Icone({ traces }: { traces: string[] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
    >
      {traces.map((d) => (
        <path key={d} strokeLinecap="round" strokeLinejoin="round" d={d} />
      ))}
    </svg>
  );
}

// Tracés Lucide (licence ISC, voir CREDITS.md).
export const SONS: Son[] = [
  {
    id: "pluie",
    nom: "Pluie",
    url: url("pluie"),
    icone: (
      <Icone
        traces={[
          "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242",
          "M16 14v6",
          "M8 14v6",
          "M12 16v6",
        ]}
      />
    ),
  },
  {
    id: "orage",
    nom: "Orage",
    url: url("orage"),
    icone: (
      <Icone
        traces={["M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973", "m13 12-3 5h4l-3 5"]}
      />
    ),
  },
  {
    id: "vent",
    nom: "Vent",
    url: url("vent"),
    icone: (
      <Icone
        traces={[
          "M12.8 19.6A2 2 0 1 0 14 16H2",
          "M17.5 8a2.5 2.5 0 1 1 2 4H2",
          "M9.8 4.4A2 2 0 1 1 11 8H2",
        ]}
      />
    ),
  },
  {
    id: "foret",
    nom: "Forêt",
    url: url("foret"),
    icone: (
      <Icone
        traces={[
          "M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0",
          "M7 16v6",
          "M13 19v3",
          "M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5",
        ]}
      />
    ),
  },
  {
    id: "oiseaux",
    nom: "Oiseaux",
    url: url("oiseaux"),
    icone: (
      <Icone
        traces={[
          "M16 7h.01",
          "M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20",
          "m20 7 2 .5-2 .5",
          "M10 18v3",
          "M14 17.75V21",
          "M7 18a6 6 0 0 0 3.84-10.61",
        ]}
      />
    ),
  },
  {
    id: "vagues",
    nom: "Vagues",
    url: url("vagues"),
    icone: (
      <Icone
        traces={[
          "M2 12q2.5 2 5 0t5 0 5 0 5 0",
          "M2 19q2.5 2 5 0t5 0 5 0 5 0",
          "M2 5q2.5 2 5 0t5 0 5 0 5 0",
        ]}
      />
    ),
  },
  {
    id: "riviere",
    nom: "Rivière",
    url: url("riviere"),
    icone: (
      <Icone
        traces={[
          "M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05",
          "M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97",
        ]}
      />
    ),
  },
  {
    id: "feu",
    nom: "Feu",
    url: url("feu"),
    icone: (
      <Icone
        traces={[
          "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4",
        ]}
      />
    ),
  },
];
