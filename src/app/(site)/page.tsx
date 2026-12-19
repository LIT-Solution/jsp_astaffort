import { Hero } from "@/components/accueil/Hero";
import { Faq } from "@/components/accueil/Faq";
import { QuiSommesNous } from "@/components/accueil/QuiSommesNous";
import { Rejoindre } from "@/components/accueil/Rejoindre";

export default function Accueil() {
  return (
    <div className="accueil">
      <Hero />
      <QuiSommesNous />
      <Rejoindre />
      <Faq />
    </div>
  );
}
