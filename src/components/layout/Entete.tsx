import Image from "next/image";
import Link from "next/link";
import { liens } from "@/content/navigation";
import { site } from "@/content/site";
import styles from "./Entete.module.css";

export function Entete() {
  return (
    <header className={styles.entete}>
      <div className={`conteneur ${styles.barre}`}>
        <Link href="/" className={styles.marque}>
          <Image src="/logo.png" alt="" width={44} height={55} />
          {site.nom}
        </Link>
        <nav aria-label="Navigation principale" className={styles.liens}>
          {liens.map((l) => (
            <Link key={l.href} href={l.href}>{l.titre}</Link>
          ))}
        </nav>
        <Link href="/candidature" className={`bouton ${styles.action}`}>Nous rejoindre</Link>
      </div>
    </header>
  );
}
