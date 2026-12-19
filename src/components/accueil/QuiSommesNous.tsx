import Image from "next/image";
import { chiffres, modules } from "@/content/site";
import styles from "./QuiSommesNous.module.css";

export function QuiSommesNous() {
  return (
    <section id="qui-sommes-nous">
      <div className={`section ${styles.haut}`}>
        <div className={`conteneur ${styles.grille}`}>
          <Image
            src="/images/qui-image1.jpg"
            alt="Jeunes sapeurs-pompiers en tenue, alignés au garde-à-vous"
            width={1440}
            height={1440}
            sizes="(min-width: 900px) 40vw, 100vw"
            className={`${styles.photo} apparait`}
          />
          <div>
            <h2 className="apparait">Qui sommes-nous</h2>
            <p className={`${styles.intro} apparait`}>
              Chaque samedi matin, les jeunes sapeurs-pompiers se retrouvent au centre de secours d&apos;Astaffort pour se former,
              encadrés par des animateurs diplômés.
            </p>
            <dl className={styles.chiffres}>
              {chiffres.map((c) => (
                <div key={c.valeur} className="apparait">
                  <dt>{c.valeur}</dt>
                  <dd>
                    {c.libelle}
                    {c.cycles && (
                      <ul className={styles.cycles}>
                        {c.cycles.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className={`conteneur ${styles.modules}`}>
          <p className="apparait">Trois modules de formation</p>
          <ul>
            {modules.map((m) => (
              <li key={m} className="apparait">{m}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
