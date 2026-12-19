import Image from "next/image";
import Link from "next/link";
import { liens } from "@/content/navigation";
import { site } from "@/content/site";
import styles from "./PiedDePage.module.css";

export function PiedDePage() {
  return (
    <footer className={styles.pied}>
      <div className={`conteneur ${styles.grille}`}>
        <div className={styles.marque}>
          <Image src="/logo.png" alt="" width={64} height={80} />
          <div>
            <strong>{site.nomComplet}</strong>
            <div>{site.commune}</div>
          </div>
        </div>
        <nav aria-label="Pied de page" className={styles.liens}>
          {liens.map((l) => (
            <Link key={l.href} href={l.href}>{l.titre}</Link>
          ))}
          <Link href="/mentions-legales">Mentions légales</Link>
        </nav>
        <p>En cas d&apos;urgence, composez le <a href="tel:18">18</a> ou le <a href="tel:112">112</a>.</p>
      </div>
      <div className={`conteneur ${styles.bas}`}>
        <Link href="/admin" className={styles.discret}>Administration</Link>
      </div>
    </footer>
  );
}
