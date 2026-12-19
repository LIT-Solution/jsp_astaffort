// Tous les textes modifiables du site.
// À CONFIRMER avec l'encadrement avant mise en ligne : rentrée, pièces demandées.

export const site = {
  nom: "JSP Astaffort",
  nomComplet: "Jeunes sapeurs-pompiers d'Astaffort",
  commune: "Astaffort, Lot-et-Garonne",
};

// « Qui sommes-nous » : les chiffres clés, puis les trois modules de formation.
export const chiffres = [
  { valeur: "2023", libelle: "Création de la section" },
  { valeur: "3 ans", libelle: "de formation, en 4 cycles", cycles: ["JSP 1", "JSP 2", "JSP 3", "JSP 4"] },
  { valeur: "Samedi", libelle: "matin, hors vacances scolaires" },
  { valeur: "Astaffort", libelle: "au centre de secours" },
];
export const modules = ["Incendie", "Secourisme", "Opérations diverses"];

// Le parcours de la section « Comment nous rejoindre », dans l'ordre : une entrée par étape.
// Pour changer une photo : modifier `photo.src` (fichier dans public/images) et `photo.cadrage`.
export type EtapeRejoindre = {
  etiquette: string;
  quand?: string;
  titre: string;
  texte: string;
  liste?: string[];
  lien?: { texte: string; href: string };
  photo: { src: string; alt: string; cadrage?: string };
};

// À CONFIRMER avec l'encadrement : la liste des conditions (seule la tranche d'âge 12-14 ans est confirmée).
export const parcoursRejoindre: EtapeRejoindre[] = [
  {
    etiquette: "Avant de commencer",
    titre: "Les conditions",
    texte: "Pour candidater, il faut :",
    liste: [
      "avoir entre 12 et 14 ans",
      "être accompagné d'un responsable légal, qui donne son autorisation",
      "fournir un certificat médical d'aptitude",
    ],
    photo: { src: "/images/image4.jpg", alt: "Jeunes sapeurs-pompiers équipés et un animateur devant un camion", cadrage: "60% 50%" },
  },
  {
    etiquette: "Étape 1",
    quand: "Inscriptions de janvier à juin",
    titre: "Déposer votre candidature",
    texte:
      "Déposez votre candidature depuis le formulaire du site : renseignez les informations du jeune et d'un responsable légal, puis quelques mots de motivation.",
    lien: { texte: "Déposer ma candidature", href: "/candidature" },
    photo: { src: "/images/image1.jpg", alt: "Sapeurs-pompiers devant un camion, portes de matériel ouvertes", cadrage: "45% 65%" },
  },
  {
    etiquette: "Étape 2",
    titre: "Tests et entretiens",
    texte: "Si votre candidature est retenue, le jeune passe des épreuves sportives (course, pompes, gainage…) et un entretien de motivation avec les animateurs.",
    photo: { src: "/images/image5.jpg", alt: "Deux jeunes sapeurs-pompiers équipés manœuvrent un tuyau", cadrage: "50% 65%" },
  },
  {
    etiquette: "Étape 3",
    titre: "Officiellement JSP",
    texte: "Si le jeune est retenu, il devient officiellement jeune sapeur-pompier de la section d'Astaffort.",
    photo: { src: "/images/qui-image1.jpg", alt: "Jeunes sapeurs-pompiers en tenue, alignés au garde-à-vous", cadrage: "45% 50%" },
  },
];

// Photos du collage flouté en haut de l'accueil, de gauche à droite. `cadrage` = point de la photo gardé visible.
export const photosAccueil = [
  { fichier: "image1.jpg", cadrage: "40% 70%" },
  { fichier: "image2.jpg", cadrage: "50% 50%" },
  { fichier: "image3.jpg", cadrage: "55% 60%" },
  { fichier: "image4.jpg", cadrage: "60% 55%" },
  { fichier: "image5.jpg", cadrage: "55% 65%" },
];
