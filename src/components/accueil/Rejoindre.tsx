import Image from "next/image";
import Link from "next/link";
import { parcoursRejoindre } from "@/content/site";
import styles from "./Rejoindre.module.css";

export function Rejoindre() {
  return (
    <section id="rejoindre" className={`section ${styles.fond}`}>
      <div className="conteneur">
        <h2 className="apparait">Comment nous rejoindre</h2>
        <p className="chapeau apparait">Les étapes, de la candidature à l&apos;entrée dans la section.</p>
        <ol className={`trace ${styles.parcours}`}>
          {parcoursRejoindre.map((e, i) => (
            <li key={e.titre} className={`${styles.etape} ${i % 2 ? styles.inverse : ""}`}>
              <div className={`${styles.texte} apparait`}>
                <span className={styles.etiquette}>{e.etiquette}</span>
                {e.quand && <span className={styles.quand}>{e.quand}</span>}
                <h3>{e.titre}</h3>
                <p>{e.texte}</p>
                {e.liste && (
                  <ul>
                    {e.liste.map((ligne) => (
                      <li key={ligne}>{ligne}</li>
                    ))}
                  </ul>
                )}
                {e.lien && (
                  <Link href={e.lien.href} className={`bouton ${styles.lien}`}>
                    {e.lien.texte}
                  </Link>
                )}
              </div>
              <span className={`apparait ${styles.repere} ${i === parcoursRejoindre.length - 1 ? styles.arrivee : ""}`} aria-hidden="true">
                {i > 0 && i}
              </span>
              <div className={`${styles.photo} apparait`}>
                <Image src={e.photo.src} alt={e.photo.alt} fill sizes="(min-width: 900px) 480px, 90vw" style={{ objectPosition: e.photo.cadrage }} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
