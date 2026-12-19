import { Entete } from "@/components/layout/Entete";
import { PiedDePage } from "@/components/layout/PiedDePage";

// Pages publiques : barre de navigation et pied de page. L'administration (/admin) n'en a pas.
export default function MiseEnPagePublique({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Entete />
      <main className="flex-1">{children}</main>
      <PiedDePage />
    </>
  );
}
