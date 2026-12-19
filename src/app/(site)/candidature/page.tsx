"use client";

import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { submitCandidature } from "@/lib/submit-candidature";
import { FormParents } from "@/components/candidature/form-parents";
import { FormEnfant } from "@/components/candidature/form-enfant";
import type { FormEnfantData } from "@/components/candidature/form-enfant";
import { FormDocuments } from "@/components/candidature/form-documents";
import type { FormDocumentsData } from "@/components/candidature/form-documents";
import { Recap } from "@/components/candidature/recap";
import {
  BackLink,
  Notice,
  Panel,
  PanelHeader,
  PrimaryButton,
  SecondaryLink,
  StepFooter,
  StepShell,
} from "@/components/candidature/ui";
import { Check, Download } from "lucide-react";
import { CONTACT, SAISON } from "@/content/section";

type Step = "intro" | "documents" | "parents" | "enfant" | "pieces" | "recap" | "confirmation";


const processSteps = [
  {
    title: "Candidater",
    description: "Remplissez le formulaire en ligne avec le candidat et un responsable légal.",
  },
  {
    title: "Recevoir la convocation",
    description:
      "Si votre candidature est retenue, vous recevez un e-mail avec une convocation aux épreuves sportives.",
  },
];

const conditions = [
  "Avoir entre 12 et 14 ans au moment du recrutement",
  "Les candidats de 12 ans doivent être dans leur année des 13 ans",
  "Être apte physiquement (certificat médical requis)",
  "Avoir l'autorisation parentale",
  "Fournir un certificat de 50 mètres nage libre",
  `Fournir les bulletins scolaires de l'année ${SAISON}`,
];

const documents = [
  {
    title: "Certificat médical",
    description:
      "Certificat de non contre-indication à la pratique du sport et de l'activité de JSP, à faire remplir par votre médecin traitant.",
    href: "/documents/certificat-medical-jsp.pdf",
  },
  {
    title: "Autorisation de soins",
    description:
      "Autorisation de soins à remplir et signer par les représentants légaux du candidat.",
    href: "/documents/autorisation-de-soins.pdf",
  },
  {
    title: "Autorisation parentale",
    description:
      "Autorisation parentale obligatoire pour tout mineur souhaitant intégrer la section JSP.",
    href: "/documents/autorisation-parentale.pdf",
  },
  {
    title: "Autorisation droit à l'image",
    description:
      "Autorisation de droit à l'image à remplir et signer par les représentants légaux du candidat.",
    href: "/documents/autorisation-droit-image.pdf",
  },
];

function useCountdown(targetDate: string | null) {
  const [timeLeft, setTimeLeft] = useState<{ jours: number; heures: number; minutes: number; secondes: number } | null>(null);

  useEffect(() => {
    if (!targetDate) return;
    const target = new Date(targetDate).getTime();

    const update = () => {
      const now = Date.now();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft(null);
        return;
      }
      setTimeLeft({
        jours: Math.floor(diff / (1000 * 60 * 60 * 24)),
        heures: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        secondes: Math.floor((diff / 1000) % 60),
      });
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  return timeLeft;
}

function CountdownUnit({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col items-start gap-1 px-4 py-4 sm:px-6">
      <span className="font-mono text-3xl tabular-nums text-stone-900 sm:text-4xl">
        {String(value).padStart(2, "0")}
      </span>
      <span className="text-sm text-stone-500">{label}</span>
    </div>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error" | "exists">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

    setStatus("loading");
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: email.toLowerCase().trim() });

    if (error) {
      setStatus(error.code === "23505" ? "exists" : "error");
    } else {
      setStatus("success");
    }
  };

  if (status === "success") {
    return (
      <Panel className="flex items-start gap-3 p-5 sm:p-6">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={1.5} />
        <div>
          <p className="text-sm font-medium text-stone-900">Inscription confirmée</p>
          <p className="mt-1 text-sm text-stone-600">
            Vous recevrez un e-mail dès l&apos;ouverture des candidatures.
          </p>
        </div>
      </Panel>
    );
  }

  return (
    <Panel className="p-5 sm:p-6">
      <p className="text-base font-medium text-stone-900">Être prévenu de la réouverture</p>
      <p className="mt-1 text-sm text-stone-600">
        Renseignez votre adresse e-mail pour recevoir une notification dès que les candidatures seront ouvertes.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          aria-label="Adresse e-mail"
          placeholder="exemple@email.com"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setStatus("idle"); }}
          className="h-11 w-full flex-1 rounded-[10px] border border-stone-900/20 bg-white px-3 text-[15px] outline-none placeholder:text-stone-400 focus-visible:border-stone-900 focus-visible:ring-3 focus-visible:ring-stone-900/10"
        />
        <PrimaryButton
          type="submit"
          arrow={false}
          disabled={status === "loading" || !email}
        >
          {status === "loading" ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            "M'inscrire"
          )}
        </PrimaryButton>
      </form>
      {status === "exists" && (
        <p className="mt-2 text-xs text-stone-600">Cette adresse e-mail est déjà inscrite.</p>
      )}
      {status === "error" && (
        <p className="mt-2 text-xs text-red-700">Une erreur est survenue. Réessayez plus tard.</p>
      )}
      <p className="mt-4 text-xs text-stone-500">
        Votre e-mail sera uniquement utilisé pour vous prévenir de l&apos;ouverture des candidatures.
      </p>
    </Panel>
  );
}

function ClosedPage({ dateReouverture }: { dateReouverture: string | null }) {
  const countdown = useCountdown(dateReouverture);

  return (
    <div className="cand min-h-screen bg-stone-50 pt-28 pb-24">
      <div className="cand-in mx-auto max-w-2xl px-4 sm:px-6">
        <BackLink href="/">Retour à l&apos;accueil</BackLink>

        <header className="mt-12">
          <p className="font-mono text-xs text-stone-500">Saison {SAISON}</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold leading-[1.05] text-stone-900 sm:text-5xl">
            Les candidatures sont fermées
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600">
            Les candidatures pour la section des Jeunes Sapeurs-Pompiers d&apos;Astaffort
            ne sont pas ouvertes pour le moment.
          </p>
        </header>

        {countdown && (
          <div className="mt-12">
            <p className="text-sm text-stone-600">Ouverture dans</p>
            <div className="mt-3 grid grid-cols-4 divide-x divide-stone-900/10 overflow-hidden rounded-2xl border border-stone-900/10 bg-white">
              <CountdownUnit value={countdown.jours} label="jours" />
              <CountdownUnit value={countdown.heures} label="heures" />
              <CountdownUnit value={countdown.minutes} label="minutes" />
              <CountdownUnit value={countdown.secondes} label="secondes" />
            </div>
            <p className="mt-4 text-sm text-stone-600">
              Ouverture prévue le{" "}
              <span className="font-medium text-stone-900">
                {new Date(dateReouverture!).toLocaleDateString("fr-FR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </p>
          </div>
        )}

        {!countdown && !dateReouverture && (
          <p className="mt-10 text-sm text-stone-600">
            Aucune date de réouverture n&apos;a été communiquée. Revenez consulter cette page ultérieurement.
          </p>
        )}

        <div className="mt-12">
          <NewsletterForm />
        </div>

        <div className="mt-8">
          <SecondaryLink href="/">Retour à l&apos;accueil</SecondaryLink>
        </div>
      </div>
    </div>
  );
}

const emptyResponsable = {
  nom: "",
  prenom: "",
  adresse: "",
  commune: "",
  telephone: "",
  email: "",
};

export default function CandidaturePage() {
  const [step, setStep] = useState<Step>("intro");
  const [configLoaded, setConfigLoaded] = useState(false);
  const [candidaturesOuvertes, setCandidaturesOuvertes] = useState(true);
  const [dateReouverture, setDateReouverture] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("site_config")
      .select("candidatures_ouvertes, date_reouverture")
      .eq("id", 1)
      .single()
      .then(({ data }) => {
        if (data) {
          setCandidaturesOuvertes(data.candidatures_ouvertes);
          setDateReouverture(data.date_reouverture);
        }
        setConfigLoaded(true);
      });
  }, []);

  const [parentsData, setParentsData] = useState({
    responsable1: { ...emptyResponsable },
    responsable2: { ...emptyResponsable },
    situationFamiliale: "",
    faitA: "",
    faitLe: "",
    signature: "",
  });

  const [enfantData, setEnfantData] = useState<FormEnfantData>({
    nom: "",
    prenom: "",
    dateNaissance: "",
    adresse: "",
    commune: "",
    telephone: "",
    email: "",
    sport: "",
    niveauCompetition: "",
    photo: "",
    college: "",
    motivation: "",
    faitA: "",
    faitLe: "",
    signature: "",
  });

  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const [documentsData, setDocumentsData] = useState<FormDocumentsData>({
    certificatMedical: null,
    autorisationSoins: null,
    autorisationParentale: null,
    autorisationDroitImage: null,
    certificatNage: null,
    bulletins: null,
  });

  const goTo = useCallback((next: Step) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);


  if (!configLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-stone-50">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-stone-300 border-t-stone-600" />
      </div>
    );
  }

  if (!candidaturesOuvertes) {
    return <ClosedPage dateReouverture={dateReouverture} />;
  }

  return (
    <div className="cand min-h-screen bg-stone-50 pt-28 pb-24">
      <div
        className={
          step === "intro"
            ? "mx-auto max-w-6xl px-4 sm:px-6"
            : "mx-auto max-w-4xl px-4 sm:px-6"
        }
      >
        {step === "intro" && (
          <div className="cand-in">
            <BackLink href="/">Retour à l&apos;accueil</BackLink>

            <header className="mt-10 max-w-3xl">
              <p className="font-mono text-xs text-stone-500">Saison {SAISON}</p>
              <h1 className="mt-3 font-heading text-5xl font-semibold leading-[1.02] text-stone-900 sm:text-6xl">
                Candidater aux JSP d&apos;Astaffort
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-stone-600">
                Vérifiez que le candidat remplit les conditions, puis déposez le dossier en ligne.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <PrimaryButton onClick={() => goTo("documents")} className="h-14 px-8 text-base">
                  Commencer la candidature
                </PrimaryButton>
                <p className="text-sm text-stone-600">Quelques minutes, avec un responsable légal</p>
              </div>
            </header>

            <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-14">
              <section className="lg:col-span-7">
                <h2 className="font-heading text-3xl font-semibold text-stone-900">
                  Conditions à remplir
                </h2>
                <ul className="mt-6 divide-y divide-stone-900/10 rounded-2xl border border-stone-900/10 bg-white">
                  {conditions.map((c) => (
                    <li key={c} className="flex items-start gap-3 px-5 py-4 text-base text-stone-800">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-bleu" strokeWidth={1.75} />
                      {c}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="lg:col-span-5">
                <section>
                  <h2 className="font-heading text-3xl font-semibold text-stone-900">Le déroulement</h2>
                  <ol className="mt-6 space-y-6">
                    {processSteps.map((s, i) => (
                      <li key={s.title} className="flex gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-stone-900/15 bg-white font-mono text-sm text-stone-900">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div className="pt-1.5">
                          <h3 className="text-lg font-medium text-stone-900">{s.title}</h3>
                          <p className="mt-1 text-base leading-relaxed text-stone-600">{s.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>
            </div>

            <section className="mt-14 flex flex-col gap-6 rounded-2xl bg-nuit p-6 text-white sm:p-10 md:flex-row md:items-center md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-heading text-3xl font-semibold">Prêt à déposer le dossier ?</h2>
                <p className="mt-2 text-[15px] leading-relaxed text-white/80">
                  Le formulaire doit être signé par les responsables légaux. Il se remplit en une seule fois :
                  rien n&apos;est sauvegardé en cours de route.
                </p>
              </div>
              <PrimaryButton onClick={() => goTo("documents")} className="h-14 shrink-0 px-8 text-base">
                Commencer la candidature
              </PrimaryButton>
            </section>
          </div>
        )}

        {step === "documents" && (
          <StepShell current="documents" title="Avant de commencer" onBack={() => goTo("intro")}>
            <div className="space-y-6">
              <Panel>
                <h2 className="text-lg font-medium text-stone-900">Engagement sur l&apos;honneur</h2>
                <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-stone-700">
                  <p>
                    En poursuivant cette candidature, je m&apos;engage sur l&apos;honneur à fournir
                    des informations exactes et véridiques. Toute fausse déclaration entraînera
                    le rejet immédiat de la candidature ou l&apos;exclusion de la section.
                  </p>
                  <p>
                    Les informations recueillies sont destinées exclusivement à la gestion des
                    candidatures de la section JSP d&apos;Astaffort.
                  </p>
                </div>
                <div className="mt-5">
                  <Notice>
                    <ul className="space-y-1.5">
                      <li>
                        Les candidatures ne sont pas sauvegardées en cours de route. En cas de
                        coupure ou de fermeture de la page, il faudra tout recommencer.
                      </li>
                      <li>Tout envoi est définitif et ne pourra pas être modifié.</li>
                    </ul>
                  </Notice>
                </div>
                <p className="mt-5 text-sm text-stone-600">
                  En cas de problème, contactez-nous à{" "}
                  <a
                    href={`mailto:${CONTACT}`}
                    className="font-medium text-stone-900 underline underline-offset-2 hover:text-bleu"
                  >
                    {CONTACT}
                  </a>
                </p>
              </Panel>

              <Panel>
                <PanelHeader
                  title="Documents à télécharger"
                  description="Téléchargez, imprimez et faites remplir ces documents avant de poursuivre."
                />

                <ul className="mt-6 divide-y divide-stone-900/10 border-y border-stone-900/10">
                  {documents.map((doc) => (
                    <li key={doc.title}>
                      <a
                        href={doc.href}
                        download
                        className="group -mx-3 flex items-center gap-4 rounded-[10px] px-3 py-4 transition-colors hover:bg-stone-50"
                      >
                        <div className="flex-1">
                          <p className="font-medium text-stone-900">{doc.title}</p>
                          <p className="mt-0.5 text-sm text-stone-600">{doc.description}</p>
                        </div>
                        <span className="flex shrink-0 items-center gap-2 text-sm text-stone-600 transition-colors group-hover:text-bleu">
                          <Download className="h-4 w-4" strokeWidth={1.5} />
                          <span className="hidden sm:inline">PDF</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>

                <p className="mt-5 text-sm text-stone-600">
                  Ces documents devront être remis signés lors de l&apos;entretien ou envoyés
                  avec le dossier de candidature.
                </p>

                <div className="mt-5">
                  <Notice>
                    <p className="font-medium text-stone-900">Autres documents à prévoir</p>
                    <p className="mt-1">
                      En plus des documents ci-dessus, il faudra déposer, à l&apos;étape des pièces
                      jointes, le <strong className="font-medium text-stone-900">certificat de 50 mètres nage libre</strong>{" "}
                      et les{" "}
                      <strong className="font-medium text-stone-900">bulletins scolaires de l&apos;année {SAISON}</strong>.
                    </p>
                  </Notice>
                </div>
              </Panel>

              <StepFooter>
                <PrimaryButton onClick={() => goTo("parents")}>
                  J&apos;ai pris connaissance, continuer
                </PrimaryButton>
              </StepFooter>
            </div>
          </StepShell>
        )}

        {step === "parents" && (
          <StepShell
            current="parents"
            title="Fiche des parents"
            description="Renseignez les informations des responsables légaux du candidat."
            onBack={() => goTo("documents")}
          >
            <FormParents
              data={parentsData}
              onChange={setParentsData}
              onNext={() => goTo("enfant")}
            />
          </StepShell>
        )}

        {step === "enfant" && (
          <StepShell
            current="enfant"
            title="Le candidat"
            description="Renseignez les informations du jeune qui souhaite intégrer la section."
            onBack={() => goTo("parents")}
          >
            <FormEnfant
              data={enfantData}
              onChange={setEnfantData}
              onNext={() => goTo("pieces")}
            />
          </StepShell>
        )}

        {step === "pieces" && (
          <StepShell
            current="pieces"
            title="Pièces jointes"
            description="Déposez les documents demandés pour finaliser le dossier de candidature."
            onBack={() => goTo("enfant")}
          >
            <FormDocuments
              data={documentsData}
              onChange={setDocumentsData}
              onNext={() => goTo("recap")}
            />
          </StepShell>
        )}

        {step === "recap" && (
          <StepShell
            current="recap"
            title="Récapitulatif"
            description="Vérifiez l'ensemble des informations avant l'envoi définitif de la candidature."
            onBack={() => goTo("pieces")}
          >
            <Recap
              parentsData={parentsData}
              enfantData={enfantData}
              documentsData={documentsData}
              sending={sending}
              sendError={sendError}
              onEdit={(target) => goTo(target)}
              onSubmit={async (rgpdConsent: boolean) => {
                setSending(true);
                setSendError("");
                try {
                  await submitCandidature(enfantData, parentsData, documentsData, rgpdConsent);
                  goTo("confirmation");
                } catch (err) {
                  setSendError(
                    err instanceof Error ? err.message : "Une erreur est survenue lors de l'envoi."
                  );
                } finally {
                  setSending(false);
                }
              }}
            />
          </StepShell>
        )}

        {step === "confirmation" && (
          <div className="cand-in flex min-h-[60vh] flex-col justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-stone-900/15 bg-white">
              <Check className="h-5 w-5 text-emerald-700" strokeWidth={1.5} />
            </span>
            <h1 className="mt-8 font-heading text-4xl font-semibold leading-[1.05] text-stone-900 sm:text-5xl">
              Candidature envoyée
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed text-stone-600">
              Votre candidature a bien été enregistrée. Vous recevrez une réponse par e-mail
              dans les prochaines semaines.
            </p>
            <p className="mt-2 text-sm text-stone-600">
              En cas de question, contactez-nous à{" "}
              <a
                href={`mailto:${CONTACT}`}
                className="font-medium text-stone-900 underline underline-offset-2 hover:text-bleu"
              >
                {CONTACT}
              </a>
            </p>
            <div className="mt-10">
              <SecondaryLink href="/">Retour à l&apos;accueil</SecondaryLink>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
