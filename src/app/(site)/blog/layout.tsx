import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Blog — Actualités des JSP d'Astaffort",
  description:
    "Retrouvez toutes les actualités, événements et moments forts de la section des Jeunes Sapeurs-Pompiers d'Astaffort à Agen, Lot-et-Garonne (47).",
  openGraph: {
    title: "Blog — Actualités des JSP d'Astaffort",
    description:
      "Actualités, événements et vie de la section des Jeunes Sapeurs-Pompiers d'Astaffort.",
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
