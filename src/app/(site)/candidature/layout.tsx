import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Candidature JSP — Rejoins les Jeunes Sapeurs-Pompiers d'Astaffort",
  description:
    "Dépose ta candidature pour rejoindre les Jeunes Sapeurs-Pompiers d'Astaffort. Ouvert aux jeunes de 12 à 14 ans, formation de 3 ans à Agen et Passage d'Agen (Lot-et-Garonne, 47).",
  openGraph: {
    title: "Candidature JSP — Rejoins les Sapeurs-Pompiers d'Astaffort",
    description:
      "Dépose ta candidature en ligne pour devenir Jeune Sapeur-Pompier à Agen, Lot-et-Garonne.",
  },
};

export default function CandidatureLayout({ children }: { children: React.ReactNode }) {
  return children;
}
