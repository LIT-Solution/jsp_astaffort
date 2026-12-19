// Informations de la section utilisées par la candidature, l'administration et les e-mails.
// À CONFIRMER avant mise en ligne : SAISON, CONTACT (adresse publique), LIEU.

export const SAISON = "2027/2028";
export const NOM_SECTION = "Section des Jeunes Sapeurs-Pompiers d'Astaffort";
export const LIEU = "Centre de secours d'Astaffort";

// Définie dans .env.local ; l'adresse de repli n'existe pas, elle signale qu'il faut la renseigner.
export const CONTACT = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "contact@a-renseigner.invalid";
export const URL_SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
