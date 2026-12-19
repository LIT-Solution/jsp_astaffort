import Image from "next/image";
import Link from "next/link";
import { photosAccueil } from "@/content/site";
import styles from "./Hero.module.css";

export function Hero() {
  return (
    <section data-hero className={styles.hero}>
      <div className={styles.collage} aria-hidden="true">
        {photosAccueil.map((p, i) => (
          <div key={p.fichier} className={styles.cadre}>
            <Image
              src={`/images/${p.fichier}`}
              alt=""
              fill
              preload={i < 3}
              sizes="(min-width: 800px) 20vw, 40vw"
              style={{ objectFit: "cover", objectPosition: p.cadrage }}
            />
          </div>
        ))}
      </div>
      <div className={styles.voile} />
      <div className={`conteneur ${styles.contenu}`}>
        <p className={styles.surtitre}>Section des jeunes sapeurs-pompiers</p>
        <h1 className={styles.titre}>
          Aider, <span>servir, s&apos;engager.</span>
        </h1>
        <p className={styles.texte}>
          La Section des JSP d&apos;Astaffort forme les Sapeurs Pompiers de demain dès l&apos;âge de 12 ans.
        </p>
        <div className={styles.actions}>
          <Link href="/candidature" className="bouton">
            Déposer une candidature
          </Link>
          <Link href="/#qui-sommes-nous" className={styles.secondaire}>Découvrir la section</Link>
        </div>
      </div>
      <div className={styles.scene}>
        {/* plan arrière : plus petit, plus haut, légèrement assombri */}
        <div className={styles.arriere}>
          <Image
            src="/images/groupe-equipement.png"
            alt="Deux sapeurs-pompiers de dos, casque rouge, bouteille d'air sur le dos"
            width={358}
            height={670}
            preload
            sizes="(min-width: 800px) 20vw, 40vw"
          />
        </div>
        {/* plan avant : grand, le bas du cadre coupe les jambes */}
        <Image
          src="/images/duo-equipement-sans-tuyau.png"
          alt="Deux sapeurs-pompiers en tenue s'aident à ajuster leur masque"
          width={977}
          height={1072}
          preload
          sizes="(min-width: 800px) 45vw, 80vw"
          className={styles.avant}
        />
      </div>
    </section>
  );
}
