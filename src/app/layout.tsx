import type { Metadata } from "next";
import { Barlow, Barlow_Condensed, IBM_Plex_Mono, Inter } from "next/font/google";
import { headers } from "next/headers";
import { Apparitions } from "@/components/commun/Apparitions";
import { site } from "@/content/site";
import "./globals.css";

const texte = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--police-texte" });
const titre = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700", "800"], style: ["normal", "italic"], variable: "--police-titre" });
const lecture = Inter({ subsets: ["latin"], variable: "--police-lecture" });
const chiffres = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--police-chiffres" });

export const metadata: Metadata = {
  title: { default: site.nomComplet, template: `%s | ${site.nom}` },
  description: "L'école des jeunes sapeurs-pompiers d'Astaffort : la formation, les activités et la candidature en ligne.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined; // posé par proxy.ts, requis par la CSP
  return (
    <html lang="fr" className={`${texte.variable} ${titre.variable} ${chiffres.variable} ${lecture.variable}`} suppressHydrationWarning>
      <head>
        {/* sans JavaScript, rien n'est masqué : la classe js n'est posée que si le script tourne */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <Apparitions />
        {children}
      </body>
    </html>
  );
}
