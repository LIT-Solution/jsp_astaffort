"use client";

import { useState } from "react";
import { Separator } from "@/components/ui/separator";
import { ErrorBanner, FieldError, PrimaryButton, StepFooter } from "@/components/candidature/ui";
import { Check, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FormEnfantData } from "./form-enfant";
import type { FormDocumentsData } from "./form-documents";
import { CONTACT, SAISON } from "@/content/section";

interface ResponsableLegal {
  nom: string;
  prenom: string;
  adresse: string;
  commune: string;
  telephone: string;
  email: string;
}

interface ParentsData {
  responsable1: ResponsableLegal;
  responsable2: ResponsableLegal;
  situationFamiliale: string;
  faitA: string;
  faitLe: string;
  signature: string;
}

interface RecapProps {
  parentsData: ParentsData;
  enfantData: FormEnfantData;
  documentsData: FormDocumentsData;
  sending: boolean;
  sendError: string;
  onEdit: (step: "parents" | "enfant" | "pieces") => void;
  onSubmit: (rgpdConsent: boolean) => void;
}

function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-stone-900/10 bg-white p-5 sm:p-6",
        className
      )}
    >
      {children}
    </section>
  );
}

function SectionHeader({ title, onEdit }: { title: string; onEdit: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-medium text-stone-900">{title}</h2>
      <button
        type="button"
        onClick={onEdit}
        className="text-sm text-stone-600 underline underline-offset-4 transition-colors hover:text-bleu"
      >
        Modifier
      </button>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="py-1.5">
      <dt className="text-xs text-stone-500">{label}</dt>
      <dd className="text-[15px] text-stone-900 wrap-break-word">{value}</dd>
    </div>
  );
}

function ResponsableCard({ label, resp }: { label: string; resp: ResponsableLegal }) {
  const hasData = Object.values(resp).some((v) => v.trim());
  if (!hasData) return null;

  return (
    <div className="rounded-[10px] bg-stone-50 p-4">
      <p className="text-xs text-stone-500">{label}</p>
      <p className="mt-1 text-base font-medium text-stone-900">
        {resp.prenom} {resp.nom}
      </p>
      <dl className="mt-3 grid gap-x-6 sm:grid-cols-2">
        <InfoRow label="Adresse" value={`${resp.adresse}, ${resp.commune}`} />
        <InfoRow label="Téléphone" value={resp.telephone} />
        <InfoRow label="E-mail" value={resp.email} />
      </dl>
    </div>
  );
}

const situationLabels: Record<string, string> = {
  ensemble: "En couple / Mariés / Pacsés",
  separes: "Célibataire",
};

const documentLabels: Record<string, string> = {
  certificatMedical: "Certificat médical",
  autorisationSoins: "Autorisation de soins",
  autorisationParentale: "Autorisation parentale",
  autorisationDroitImage: "Autorisation droit à l'image",
  certificatNage: "Certificat 50m nage libre",
  bulletins: `Bulletins scolaires ${SAISON}`,
};

function computeAge(dateStr: string): number | null {
  if (!dateStr) return null;
  const birth = new Date(dateStr);
  const today = new Date();
  let a = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
  return a;
}

export function Recap({ parentsData, enfantData, documentsData, sending, sendError, onEdit, onSubmit }: RecapProps) {
  const [atteste, setAtteste] = useState(false);
  const [consentRgpd, setConsentRgpd] = useState(false);
  const [showError, setShowError] = useState(false);
  const age = computeAge(enfantData.dateNaissance);

  const handleSubmit = () => {
    if (!atteste || !consentRgpd) {
      setShowError(true);
      return;
    }
    onSubmit(consentRgpd);
  };

  const signedLine = (faitA: string, faitLe: string) =>
    `Signé à ${faitA}, le ${faitLe ? new Date(faitLe).toLocaleDateString("fr-FR") : "—"}`;

  return (
    <div className="space-y-6">
      <Card>
        <SectionHeader title="Le candidat" onEdit={() => onEdit("enfant")} />
        <Separator className="my-4" />

        <div className="flex flex-col gap-5 sm:flex-row">
          {enfantData.photo && (
            <img
              src={enfantData.photo}
              alt="Photo du candidat"
              className="h-28 w-22 shrink-0 rounded-[10px] border border-stone-900/10 object-cover"
            />
          )}
          <div className="flex-1">
            <p className="text-xl font-medium text-stone-900">
              {enfantData.prenom} {enfantData.nom}
            </p>
            <p className="mt-0.5 flex items-center gap-2 text-sm text-stone-600">
              <span>
                Né(e) le{" "}
                {enfantData.dateNaissance
                  ? new Date(enfantData.dateNaissance).toLocaleDateString("fr-FR", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "—"}
              </span>
              {age !== null && (
                <span
                  className={cn(
                    "font-mono tabular-nums",
                    age >= 12 && age <= 14 ? "text-stone-600" : "text-red-700"
                  )}
                >
                  · {age} ans
                </span>
              )}
            </p>

            <dl className="mt-4 grid gap-x-6 sm:grid-cols-2">
              <InfoRow label="Adresse" value={`${enfantData.adresse}, ${enfantData.commune}`} />
              <InfoRow label="Téléphone" value={enfantData.telephone} />
              <InfoRow label="E-mail" value={enfantData.email} />
              <InfoRow label="Collège" value={enfantData.college} />
              {enfantData.sport && (
                <InfoRow
                  label="Sport"
                  value={
                    enfantData.niveauCompetition
                      ? `${enfantData.sport}, ${enfantData.niveauCompetition}`
                      : enfantData.sport
                  }
                />
              )}
            </dl>
          </div>
        </div>

        {enfantData.motivation && (
          <>
            <Separator className="my-4" />
            <div>
              <p className="text-xs text-stone-500">Motivation</p>
              <p className="mt-1.5 text-[15px] leading-relaxed whitespace-pre-line text-stone-800">
                {enfantData.motivation}
              </p>
            </div>
          </>
        )}

        {enfantData.signature && (
          <>
            <Separator className="my-4" />
            <div className="flex items-center gap-4">
              <p className="text-xs text-stone-500">
                {signedLine(enfantData.faitA, enfantData.faitLe)}
              </p>
              <img
                src={enfantData.signature}
                alt="Signature du candidat"
                className="h-12 rounded-lg border border-stone-900/10 bg-white px-2"
              />
            </div>
          </>
        )}
      </Card>

      <Card>
        <SectionHeader title="Responsables légaux" onEdit={() => onEdit("parents")} />
        <Separator className="my-4" />

        <div className="flex flex-col gap-3">
          <ResponsableCard label="Responsable légal 1" resp={parentsData.responsable1} />
          <ResponsableCard label="Responsable légal 2" resp={parentsData.responsable2} />
        </div>

        <dl className="mt-3 rounded-[10px] bg-stone-50 px-4 py-3">
          <InfoRow
            label="Situation familiale"
            value={situationLabels[parentsData.situationFamiliale] || "—"}
          />
        </dl>

        {parentsData.signature && (
          <>
            <Separator className="my-4" />
            <div className="flex items-center gap-4">
              <p className="text-xs text-stone-500">
                {signedLine(parentsData.faitA, parentsData.faitLe)}
              </p>
              <img
                src={parentsData.signature}
                alt="Signature du responsable"
                className="h-12 rounded-lg border border-stone-900/10 bg-white px-2"
              />
            </div>
          </>
        )}
      </Card>

      <Card>
        <SectionHeader title="Pièces jointes" onEdit={() => onEdit("pieces")} />
        <Separator className="my-4" />

        <ul className="grid gap-x-8 sm:grid-cols-2">
          {(Object.keys(documentLabels) as (keyof FormDocumentsData)[]).map((key) => {
            const file = documentsData[key];
            return (
              <li key={key} className="flex items-start gap-2.5 py-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" strokeWidth={1.5} />
                <div className="min-w-0">
                  <p className="text-[15px] text-stone-900">{documentLabels[key]}</p>
                  {file && <p className="truncate text-xs text-stone-500">{file.name}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      <ConsentCard
        checked={atteste}
        invalid={showError && !atteste}
        onChange={(v) => {
          setAtteste(v);
          if (v) setShowError(false);
        }}
        error="Vous devez cocher cette case pour envoyer la candidature."
      >
        <p className="text-[15px] leading-snug font-medium text-stone-900">
          J&apos;atteste sur l&apos;honneur que l&apos;ensemble des informations
          fournies dans ce dossier de candidature sont exactes et véridiques.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Je reconnais avoir pris connaissance que toute fausse déclaration entraînera
          le rejet de la candidature ou l&apos;exclusion de la section JSP d&apos;Astaffort.
          Les informations recueillies sont traitées dans le cadre exclusif de la gestion
          des candidatures.
        </p>
      </ConsentCard>

      <ConsentCard
        checked={consentRgpd}
        invalid={showError && !consentRgpd}
        onChange={(v) => {
          setConsentRgpd(v);
          if (v) setShowError(false);
        }}
        error="Le consentement au traitement des données est obligatoire."
      >
        <p className="text-[15px] leading-snug font-medium text-stone-900">
          J&apos;autorise la Section des Jeunes Sapeurs-Pompiers d&apos;Astaffort
          à collecter et traiter les données personnelles de mon enfant et de notre famille.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Conformément au RGPD, les données recueillies sont utilisées exclusivement
          pour la gestion des candidatures et de la formation JSP. Elles ne seront ni
          vendues, ni transmises à des tiers à des fins commerciales. Vous pouvez exercer
          vos droits d&apos;accès, de rectification et de suppression en nous contactant
          à {CONTACT}. Pour en savoir plus, consultez notre{" "}
          <a
            href="/mentions-legales"
            target="_blank"
            className="font-medium text-stone-900 underline underline-offset-2 hover:text-bleu"
          >
            politique de confidentialité
          </a>
          .
        </p>
      </ConsentCard>

      {sendError && <ErrorBanner>{sendError}</ErrorBanner>}

      <StepFooter>
        <PrimaryButton
          onClick={handleSubmit}
          disabled={sending}
          arrow={false}
          className={cn(!sending && !(atteste && consentRgpd) && "bg-jaune/50 hover:bg-jaune/50")}
        >
          {sending ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Envoi en cours
            </>
          ) : (
            <>
              <Send className="h-4 w-4" strokeWidth={1.5} />
              Envoyer la candidature
            </>
          )}
        </PrimaryButton>
      </StepFooter>
    </div>
  );
}

function ConsentCard({
  checked,
  invalid,
  onChange,
  error,
  children,
}: {
  checked: boolean;
  invalid: boolean;
  onChange: (value: boolean) => void;
  error: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border bg-white p-5 transition-colors sm:p-6",
        checked ? "border-stone-900/40" : invalid ? "border-red-700" : "border-stone-900/10"
      )}
    >
      <label className="flex cursor-pointer items-start gap-4">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded accent-bleu"
        />
        <div>{children}</div>
      </label>
      {invalid && <FieldError message={error} />}
    </div>
  );
}
