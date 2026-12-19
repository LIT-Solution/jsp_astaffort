"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Révèle les éléments `.apparait` (et trace la ligne `.trace`) quand ils entrent dans l'écran.
export function Apparitions() {
  const chemin = usePathname(); // la page change sans recharger : il faut observer les nouveaux éléments
  useEffect(() => {
    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty("--delai", `${i * 120}ms`); // cascade entre éléments qui arrivent ensemble
            el.classList.add("visible");
            observateur.unobserve(el);
          });
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll(".apparait:not(.visible), .trace:not(.visible)").forEach((el) => observateur.observe(el));
    return () => observateur.disconnect();
  }, [chemin]);
  return null;
}
