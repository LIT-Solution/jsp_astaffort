"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  ErrorBanner,
  FieldError,
  Panel,
  PanelHeader,
  PrimaryButton,
  StepFooter,
} from "@/components/candidature/ui";
import { SignaturePad } from "@/components/ui/signature-pad";
import { cn } from "@/lib/utils";

interface ResponsableLegal {
  nom: string;
  prenom: string;
  adresse: string;
  commune: string;
  telephone: string;
  email: string;
}

interface FormParentsData {
  responsable1: ResponsableLegal;
  responsable2: ResponsableLegal;
  situationFamiliale: string;
  faitA: string;
  faitLe: string;
  signature: string;
}

interface FormParentsProps {
  data: FormParentsData;
  onChange: (data: FormParentsData) => void;
  onNext: () => void;
}

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPhone = (phone: string) =>
  /^[0-9\s\-+().]{10,}$/.test(phone);

const formatPhone = (value: string) =>
  value.replace(/[^0-9\s\-+().]/g, "");

function ResponsableFields({
  label,
  responsable,
  onChange,
  showErrors,
  required,
}: {
  label: string;
  responsable: ResponsableLegal;
  onChange: (r: ResponsableLegal) => void;
  showErrors: boolean;
  required: boolean;
}) {
  const update = (field: keyof ResponsableLegal, value: string) => {
    onChange({ ...responsable, [field]: value });
  };

  const hasAnyField = Object.values(responsable).some((v) => v.trim() !== "");
  const shouldValidate = showErrors && (required || hasAnyField);

  return (
    <div>
      <h3 className="text-base font-medium text-stone-900">
        {label}
        {required && <span className="ml-1 text-red-700">*</span>}
        {!required && (
          <span className="ml-2 text-sm font-normal text-muted-foreground">(facultatif)</span>
        )}
      </h3>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor={`${label}-nom`}>Nom</Label>
          <Input
            id={`${label}-nom`}
            placeholder="Nom de famille"
            value={responsable.nom}
            onChange={(e) => update("nom", e.target.value)}
            className={cn("mt-1.5", shouldValidate && !responsable.nom && "border-destructive")}
          />
          {shouldValidate && !responsable.nom && <FieldError message="Champ obligatoire" />}
        </div>
        <div>
          <Label htmlFor={`${label}-prenom`}>Prénom</Label>
          <Input
            id={`${label}-prenom`}
            placeholder="Prénom"
            value={responsable.prenom}
            onChange={(e) => update("prenom", e.target.value)}
            className={cn("mt-1.5", shouldValidate && !responsable.prenom && "border-destructive")}
          />
          {shouldValidate && !responsable.prenom && <FieldError message="Champ obligatoire" />}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor={`${label}-adresse`}>Adresse</Label>
          <Input
            id={`${label}-adresse`}
            placeholder="Numéro et nom de rue"
            value={responsable.adresse}
            onChange={(e) => update("adresse", e.target.value)}
            className={cn("mt-1.5", shouldValidate && !responsable.adresse && "border-destructive")}
          />
          {shouldValidate && !responsable.adresse && <FieldError message="Champ obligatoire" />}
        </div>
        <div>
          <Label htmlFor={`${label}-commune`}>Commune de résidence</Label>
          <Input
            id={`${label}-commune`}
            placeholder="Commune"
            value={responsable.commune}
            onChange={(e) => update("commune", e.target.value)}
            className={cn("mt-1.5", shouldValidate && !responsable.commune && "border-destructive")}
          />
          {shouldValidate && !responsable.commune && <FieldError message="Champ obligatoire" />}
        </div>
        <div>
          <Label htmlFor={`${label}-telephone`}>Téléphone portable</Label>
          <Input
            id={`${label}-telephone`}
            type="tel"
            inputMode="tel"
            placeholder="06 00 00 00 00"
            value={responsable.telephone}
            onChange={(e) => update("telephone", formatPhone(e.target.value))}
            className={cn(
              "mt-1.5",
              shouldValidate && responsable.telephone && !isValidPhone(responsable.telephone) && "border-destructive",
              shouldValidate && !responsable.telephone && "border-destructive"
            )}
          />
          {shouldValidate && !responsable.telephone && <FieldError message="Champ obligatoire" />}
          {shouldValidate && responsable.telephone && !isValidPhone(responsable.telephone) && (
            <FieldError message="Numéro de téléphone invalide (10 chiffres minimum)" />
          )}
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor={`${label}-email`}>Adresse e-mail</Label>
          <Input
            id={`${label}-email`}
            type="email"
            inputMode="email"
            placeholder="exemple@email.com"
            value={responsable.email}
            onChange={(e) => update("email", e.target.value)}
            className={cn(
              "mt-1.5",
              shouldValidate && responsable.email && !isValidEmail(responsable.email) && "border-destructive",
              shouldValidate && !responsable.email && "border-destructive"
            )}
          />
          {shouldValidate && !responsable.email && <FieldError message="Champ obligatoire" />}
          {shouldValidate && responsable.email && !isValidEmail(responsable.email) && (
            <FieldError message="Format d'adresse e-mail invalide" />
          )}
        </div>
      </div>
    </div>
  );
}

function isResponsableValid(r: ResponsableLegal): boolean {
  return !!(
    r.nom.trim() &&
    r.prenom.trim() &&
    r.adresse.trim() &&
    r.commune.trim() &&
    r.telephone.trim() &&
    isValidPhone(r.telephone) &&
    r.email.trim() &&
    isValidEmail(r.email)
  );
}

export function FormParents({ data, onChange, onNext }: FormParentsProps) {
  const [showErrors, setShowErrors] = useState(false);

  const update = (field: keyof FormParentsData, value: unknown) => {
    onChange({ ...data, [field]: value });
  };

  const isComplete =
    isResponsableValid(data.responsable1) &&
    data.situationFamiliale &&
    data.faitA.trim() &&
    data.faitLe &&
    data.signature;

  const handleSubmit = () => {
    if (!isComplete) {
      setShowErrors(true);
      return;
    }
    onNext();
  };

  return (
    <div className="space-y-8">
      <Panel>
        <div>
          <PanelHeader
            title="Fiche de renseignements"
            description="Informations des responsables légaux du candidat"
          />

          <Separator className="my-6" />

          <ResponsableFields
            label="Responsable légal 1"
            responsable={data.responsable1}
            onChange={(r) => update("responsable1", r)}
            showErrors={showErrors}
            required
          />

          <Separator className="my-8" />

          <ResponsableFields
            label="Responsable légal 2"
            responsable={data.responsable2}
            onChange={(r) => update("responsable2", r)}
            showErrors={showErrors}
            required={false}
          />

          <Separator className="my-8" />

          <div>
            <h3 className="text-base font-medium text-stone-900">
              Situation familiale <span className="text-red-700">*</span>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Situation des deux responsables légaux
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-6">
              {[
                { value: "ensemble", label: "En couple / Mariés / Pacsés" },
                { value: "separes", label: "Célibataire" },
              ].map((option) => (
                <label
                  key={option.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-[10px] border border-stone-900/15 bg-white p-4 transition-colors hover:bg-stone-50 has-checked:border-stone-900 has-checked:bg-stone-50",
                    showErrors && !data.situationFamiliale && "border-destructive"
                  )}
                >
                  <input
                    type="radio"
                    name="situation"
                    value={option.value}
                    checked={data.situationFamiliale === option.value}
                    onChange={(e) => update("situationFamiliale", e.target.value)}
                    className="h-4 w-4 accent-bleu"
                  />
                  <span className="text-sm font-medium">{option.label}</span>
                </label>
              ))}
            </div>
            {showErrors && !data.situationFamiliale && (
              <FieldError message="Veuillez sélectionner une situation familiale" />
            )}
          </div>

          <Separator className="my-8" />

          <div>
            <h3 className="text-base font-medium text-stone-900">
              Signature <span className="text-red-700">*</span>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              En remplissant ces champs, vous attestez de l&apos;exactitude des informations fournies.
              Cela vaut signature électronique.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fait-a">Fait à</Label>
                <Input
                  id="fait-a"
                  placeholder="Ville"
                  value={data.faitA}
                  onChange={(e) => update("faitA", e.target.value)}
                  className={cn("mt-1.5", showErrors && !data.faitA.trim() && "border-destructive")}
                />
                {showErrors && !data.faitA.trim() && <FieldError message="Champ obligatoire" />}
              </div>
              <div>
                <Label htmlFor="fait-le">Le</Label>
                <Input
                  id="fait-le"
                  type="date"
                  value={data.faitLe}
                  onChange={(e) => update("faitLe", e.target.value)}
                  className={cn("mt-1.5", showErrors && !data.faitLe && "border-destructive")}
                />
                {showErrors && !data.faitLe && <FieldError message="Champ obligatoire" />}
              </div>
            </div>
            <div className="mt-4">
              <Label>
                Signature du responsable légal <span className="text-red-700">*</span>
              </Label>
              <SignaturePad
                value={data.signature}
                onChange={(val) => update("signature", val)}
                className={cn("mt-1.5", showErrors && !data.signature && "[&_canvas]:border-destructive")}
              />
              {showErrors && !data.signature && <FieldError message="La signature est obligatoire" />}
            </div>
          </div>
        </div>
      </Panel>

      {showErrors && !isComplete && (
        <ErrorBanner>Veuillez remplir tous les champs obligatoires avant de continuer.</ErrorBanner>
      )}

      <StepFooter>
        <PrimaryButton onClick={handleSubmit}>Étape suivante</PrimaryButton>
      </StepFooter>
    </div>
  );
}
