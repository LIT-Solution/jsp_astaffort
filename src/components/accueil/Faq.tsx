import { faq } from "@/content/faq";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section id="faq" className={`section ${styles.fond}`}>
      <div className={`conteneur ${styles.centre}`}>
        <h2 className="apparait">Tout savoir sur les JSP</h2>
        <p className="chapeau apparait">Une question sur la formation, le recrutement ou le quotidien d&apos;un JSP ? Voici les réponses.</p>
        <div className={styles.liste}>
          {faq.map((q) => (
            <details key={q.question} className={`${styles.question} apparait`}>
              <summary>{q.question}</summary>
              <p>{q.reponse ?? "Réponse à venir."}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
