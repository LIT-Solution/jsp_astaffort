import type { Metadata } from "next";
import { CONTACT } from "@/content/section";

export const metadata: Metadata = {
  title: "Mentions légales & Politique de confidentialité",
  description:
    "Mentions légales, politique de confidentialité et informations RGPD du site des Jeunes Sapeurs-Pompiers d'Astaffort.",
};

const sections = [
  {
    title: "1. Éditeur du site",
    content: [
      "**SECTION DES JEUNES SAPEURS-POMPIERS D'ASTAFFORT**",
      "Statut juridique et numéro d'immatriculation : [À COMPLÉTER]",
      "Siège social : [À COMPLÉTER]",
      `E-mail : ${CONTACT}`,
      "Directeur de la publication : [À COMPLÉTER]",
    ],
  },
  {
    title: "2. Hébergement",
    content: [
      "Hébergeur du site : [À COMPLÉTER : nom, adresse et site de l'hébergeur]",
    ],
  },
  {
    title: "3. Propriété intellectuelle",
    content: [
      "L'ensemble des contenus (textes, images, logos, photographies) présents sur ce site sont la propriété de la Section des Jeunes Sapeurs-Pompiers d'Astaffort ou de leurs auteurs respectifs. Toute reproduction, représentation ou diffusion, en tout ou partie, sans autorisation écrite préalable, est interdite.",
    ],
  },
  {
    title: "4. Données personnelles collectées",
    content: [
      "Dans le cadre du formulaire de candidature, nous collectons les données suivantes :",
      "• Informations sur le candidat : nom, prénom, date de naissance, adresse, établissement scolaire",
      "• Informations sur les représentants légaux : nom, prénom, téléphone, adresse e-mail",
      "• Documents : pièces justificatives nécessaires à l'inscription",
      "• Signature électronique des représentants légaux",
      "Ces données concernent des mineurs (12 à 14 ans). Le consentement des représentants légaux est recueilli lors de la candidature.",
    ],
  },
  {
    title: "5. Finalité du traitement",
    content: [
      "Les données collectées sont utilisées exclusivement pour :",
      "• La gestion des candidatures et du recrutement des JSP",
      "• La communication avec les familles dans le cadre de la formation",
      "• L'établissement des documents administratifs liés à l'association",
      "Aucune donnée n'est utilisée à des fins commerciales, publicitaires ou transmise à des tiers à des fins de prospection.",
    ],
  },
  {
    title: "6. Base légale du traitement",
    content: [
      "Le traitement des données repose sur le consentement explicite des représentants légaux du mineur (article 6.1.a du RGPD) et sur l'exécution de mesures précontractuelles liées à l'inscription au sein de l'association (article 6.1.b du RGPD).",
    ],
  },
  {
    title: "7. Durée de conservation",
    content: [
      "[À COMPLÉTER : durées de conservation décidées par l'association pour les candidatures retenues et non retenues]",
    ],
  },
  {
    title: "8. Destinataires des données",
    content: [
      "Les données sont accessibles uniquement :",
      "• Aux animateurs et membres du bureau de l'association",
      "• [À COMPLÉTER : autres destinataires éventuels, par exemple le SDIS]",
      "Les données sont stockées chez Supabase. [À COMPLÉTER : région d'hébergement choisie dans le projet Supabase.]",
      "Les adresses e-mail des personnes inscrites à la notification d'ouverture des candidatures sont transmises à Resend (prestataire d'envoi d'e-mails) dans le seul but d'envoyer cette notification. [À COMPLÉTER : lieu de traitement et garanties de transfert hors Union européenne le cas échéant.]",
    ],
  },
  {
    title: "9. Droits des utilisateurs",
    content: [
      "Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés, vous disposez des droits suivants :",
      "• **Droit d'accès** : obtenir la confirmation que vos données sont traitées et en recevoir une copie",
      "• **Droit de rectification** : corriger des données inexactes ou incomplètes",
      "• **Droit à l'effacement** : demander la suppression de vos données",
      "• **Droit à la limitation** : restreindre le traitement de vos données",
      "• **Droit d'opposition** : vous opposer au traitement de vos données",
      "• **Droit à la portabilité** : recevoir vos données dans un format structuré",
      `Pour exercer ces droits, contactez-nous à : ${CONTACT}`,
      "En cas de litige, vous pouvez introduire une réclamation auprès de la CNIL (Commission Nationale de l'Informatique et des Libertés) — cnil.fr.",
    ],
  },
  {
    title: "10. Cookies",
    content: [
      "Ce site n'utilise pas de cookies publicitaires ni de traceurs tiers. Seul un stockage technique, strictement nécessaire à la connexion des responsables de la section à l'espace d'administration, est utilisé.",
    ],
  },
  {
    title: "11. Responsabilité",
    content: [
      "L'association s'efforce de fournir des informations exactes et à jour. Toutefois, elle ne saurait être tenue responsable des erreurs, omissions ou résultats obtenus suite à l'utilisation de ces informations.",
      "Les liens hypertextes vers des sites extérieurs n'engagent pas la responsabilité de l'association quant au contenu de ces sites.",
    ],
  },
  {
    title: "12. Mise à jour",
    content: [
      "Les présentes mentions légales et politique de confidentialité peuvent être modifiées à tout moment. La date de dernière mise à jour est indiquée ci-dessous.",
      "Dernière mise à jour : [À COMPLÉTER].",
    ],
  },
];

function renderLine(line: string) {
  const parts = line.split(/\*\*(.*?)\*\*/g);
  if (parts.length === 1) return line;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-foreground">
        {part}
      </strong>
    ) : (
      part
    )
  );
}

export default function MentionsLegales() {
  return (
    <div className="bg-background py-32 sm:py-40 lg:py-44">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:max-w-4xl">
        <h1 className="font-heading text-3xl font-bold uppercase tracking-wide sm:text-4xl lg:text-5xl">
          Mentions légales &<br />
          Politique de confidentialité
        </h1>
        <p className="mt-4 text-muted-foreground">
          Informations légales relatives au site des Jeunes Sapeurs-Pompiers
          d&apos;Astaffort, conformément à la loi n° 2004-575 du 21 juin 2004 et
          au RGPD.
        </p>

        <div className="mt-12 space-y-10 sm:mt-16">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="text-lg font-bold sm:text-xl">{section.title}</h2>
              <div className="mt-3 space-y-2">
                {section.content.map((line, i) => (
                  <p
                    key={i}
                    className="text-sm leading-relaxed text-muted-foreground sm:text-[15px] lg:text-base"
                  >
                    {renderLine(line)}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
