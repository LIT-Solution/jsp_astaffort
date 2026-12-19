// Une question sans `reponse` affiche « Réponse à venir » : renseignez-la pour la compléter.
export type QuestionFaq = { question: string; reponse?: string };

export const faq: QuestionFaq[] = [
  {
    question: "À quel âge peut-on devenir JSP ?",
    reponse:
      "La formation est ouverte aux jeunes de 12 à 14 ans. Les candidats de 12 ans doivent être dans leur année des 13 ans au moment du recrutement.",
  },
  {
    question: "Combien de temps dure la formation ?",
    reponse: "La formation dure 3 ans, répartis en 4 cycles : JSP1, JSP2, JSP3 et JSP4.",
  },
  {
    question: "Quand ont lieu les cours ?",
    reponse: "Tous les samedis matins, sauf pendant les vacances scolaires, au centre de secours d'Astaffort.",
  },
  {
    question: "Quelles sont les épreuves de sélection ?",
    reponse:
      "Le recrutement comprend des épreuves sportives (course, pompes, gainage…) et un entretien de motivation avec les animateurs de la section.",
  },
  {
    question: "Peut-on devenir pompier après la formation JSP ?",
    reponse:
      "Oui ! Le Brevet National de JSP est un diplôme nationalement reconnu qui permet d'intégrer directement le centre de secours le plus proche de chez toi en tant que Sapeur-Pompier Volontaire dès 16 ans. Tu monteras rapidement dans les camions car tu disposeras déjà du SUAP 1 et 2, d'une partie du module incendie et d'une partie du module opérations diverses.",
  },
  {
    question: "Quand ouvrent les inscriptions ?",
    reponse:
      "Les inscriptions ouvrent généralement entre janvier et juin pour une rentrée en septembre. Consultez notre page d'actualités pour connaître les dates exactes.",
  },
];
