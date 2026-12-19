"use client";

import { useState, useRef, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  ErrorBanner,
  FieldError,
  Notice,
  Panel,
  PanelHeader,
  PrimaryButton,
  StepFooter,
} from "@/components/candidature/ui";
import { SignaturePad } from "@/components/ui/signature-pad";
import { Camera, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormEnfantData {
  nom: string;
  prenom: string;
  dateNaissance: string;
  adresse: string;
  commune: string;
  telephone: string;
  email: string;
  sport: string;
  niveauCompetition: string;
  photo: string;
  college: string;
  motivation: string;
  faitA: string;
  faitLe: string;
  signature: string;
}

interface FormEnfantProps {
  data: FormEnfantData;
  onChange: (data: FormEnfantData) => void;
  onNext: () => void;
}

const isValidEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPhone = (phone: string) =>
  /^[0-9\s\-+().]{10,}$/.test(phone);

const formatPhone = (value: string) =>
  value.replace(/[^0-9\s\-+().]/g, "");

export function FormEnfant({ data, onChange, onNext }: FormEnfantProps) {
  const [showErrors, setShowErrors] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = (field: keyof FormEnfantData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    if (file.size > 5 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        update("photo", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    update("photo", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isComplete =
    data.nom.trim() &&
    data.prenom.trim() &&
    data.dateNaissance &&
    data.adresse.trim() &&
    data.commune.trim() &&
    data.telephone.trim() &&
    isValidPhone(data.telephone) &&
    data.email.trim() &&
    isValidEmail(data.email) &&
    data.photo &&
    data.college.trim() &&
    data.motivation.trim() &&
    data.faitA.trim() &&
    data.faitLe &&
    data.signature;

  const age = useMemo(() => {
    if (!data.dateNaissance) return null;
    const birth = new Date(data.dateNaissance);
    const today = new Date();
    let a = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
    return a;
  }, [data.dateNaissance]);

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
            title="Informations du candidat"
            description="Le jeune sapeur-pompier qui souhaite rejoindre la section"
          />

          <Separator className="my-6" />

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="enfant-nom">Nom <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-nom"
                placeholder="Nom de famille"
                value={data.nom}
                onChange={(e) => update("nom", e.target.value)}
                className={cn("mt-1.5", showErrors && !data.nom.trim() && "border-destructive")}
              />
              {showErrors && !data.nom.trim() && <FieldError message="Champ obligatoire" />}
            </div>
            <div>
              <Label htmlFor="enfant-prenom">Prénom <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-prenom"
                placeholder="Prénom"
                value={data.prenom}
                onChange={(e) => update("prenom", e.target.value)}
                className={cn("mt-1.5", showErrors && !data.prenom.trim() && "border-destructive")}
              />
              {showErrors && !data.prenom.trim() && <FieldError message="Champ obligatoire" />}
            </div>
            <div>
              <Label htmlFor="enfant-date">Date de naissance <span className="text-red-700">*</span></Label>
              <div className="mt-1.5 flex items-center gap-3">
                <Input
                  id="enfant-date"
                  type="date"
                  value={data.dateNaissance}
                  onChange={(e) => update("dateNaissance", e.target.value)}
                  className={cn(showErrors && !data.dateNaissance && "border-destructive")}
                />
                {age !== null && (
                  <span className={cn(
                    "shrink-0 font-mono text-sm tabular-nums",
                    age >= 12 && age <= 14 ? "text-stone-600" : "text-red-700"
                  )}>
                    {age} ans
                  </span>
                )}
              </div>
              {showErrors && !data.dateNaissance && <FieldError message="Champ obligatoire" />}
            </div>
            <div>
              <Label htmlFor="enfant-commune">Commune de résidence <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-commune"
                placeholder="Commune"
                value={data.commune}
                onChange={(e) => update("commune", e.target.value)}
                className={cn("mt-1.5", showErrors && !data.commune.trim() && "border-destructive")}
              />
              {showErrors && !data.commune.trim() && <FieldError message="Champ obligatoire" />}
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="enfant-adresse">Adresse <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-adresse"
                placeholder="Numéro et nom de rue"
                value={data.adresse}
                onChange={(e) => update("adresse", e.target.value)}
                className={cn("mt-1.5", showErrors && !data.adresse.trim() && "border-destructive")}
              />
              {showErrors && !data.adresse.trim() && <FieldError message="Champ obligatoire" />}
            </div>
            <div>
              <Label htmlFor="enfant-tel">Téléphone portable <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-tel"
                type="tel"
                inputMode="tel"
                placeholder="06 00 00 00 00"
                value={data.telephone}
                onChange={(e) => update("telephone", formatPhone(e.target.value))}
                className={cn(
                  "mt-1.5",
                  showErrors && !data.telephone && "border-destructive",
                  showErrors && data.telephone && !isValidPhone(data.telephone) && "border-destructive"
                )}
              />
              {showErrors && !data.telephone && <FieldError message="Champ obligatoire" />}
              {showErrors && data.telephone && !isValidPhone(data.telephone) && (
                <FieldError message="Numéro de téléphone invalide (10 chiffres minimum)" />
              )}
            </div>
            <div>
              <Label htmlFor="enfant-email">Adresse e-mail <span className="text-red-700">*</span></Label>
              <Input
                id="enfant-email"
                type="email"
                inputMode="email"
                placeholder="exemple@email.com"
                value={data.email}
                onChange={(e) => update("email", e.target.value)}
                className={cn(
                  "mt-1.5",
                  showErrors && !data.email && "border-destructive",
                  showErrors && data.email && !isValidEmail(data.email) && "border-destructive"
                )}
              />
              {showErrors && !data.email && <FieldError message="Champ obligatoire" />}
              {showErrors && data.email && !isValidEmail(data.email) && (
                <FieldError message="Format d'adresse e-mail invalide" />
              )}
            </div>
          </div>

          <Separator className="my-8" />

          <div>
            <Label htmlFor="enfant-college">Collège <span className="text-red-700">*</span></Label>
            <Input
              id="enfant-college"
              placeholder="Nom du collège"
              value={data.college}
              onChange={(e) => update("college", e.target.value)}
              className={cn("mt-1.5", showErrors && !data.college.trim() && "border-destructive")}
            />
            {showErrors && !data.college.trim() && <FieldError message="Champ obligatoire" />}
          </div>

          <Separator className="my-8" />

          <div>
            <h3 className="text-base font-medium text-stone-900">Activité sportive</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Sport pratiqué et éventuel niveau de compétition
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="enfant-sport">Sport pratiqué</Label>
                <Input
                  id="enfant-sport"
                  placeholder="Ex : Football, Natation..."
                  value={data.sport}
                  onChange={(e) => update("sport", e.target.value)}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="enfant-niveau">Niveau de compétition</Label>
                <Input
                  id="enfant-niveau"
                  placeholder="Ex : Départemental, Régional..."
                  value={data.niveauCompetition}
                  onChange={(e) => update("niveauCompetition", e.target.value)}
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>

          <Separator className="my-8" />

          <div>
            <h3 className="text-base font-medium text-stone-900">
              Photo d&apos;identité <span className="text-red-700">*</span>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Photo récente du candidat (formats acceptés : JPG, PNG — 5 Mo maximum)
            </p>
            <div className="mt-4">
              {!data.photo ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "flex w-full flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-900/25 bg-white p-8 transition-colors hover:border-stone-900/50 hover:bg-stone-50",
                    showErrors && !data.photo && "border-destructive"
                  )}
                >
                  <Camera className="h-6 w-6 text-stone-500" strokeWidth={1.5} />
                  <div className="text-center">
                    <p className="text-sm font-medium">Cliquez pour ajouter une photo</p>
                    <p className="mt-1 text-xs text-muted-foreground">JPG ou PNG, 5 Mo max</p>
                  </div>
                </button>
              ) : (
                <div className="relative inline-block">
                  <img
                    src={data.photo}
                    alt="Photo du candidat"
                    className="h-40 w-32 rounded-[10px] border border-stone-900/10 object-cover"
                  />
                  <button
                    type="button"
                    onClick={removePhoto}
                    aria-label="Retirer la photo"
                    className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-stone-900 text-white transition-colors hover:bg-red-700"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {showErrors && !data.photo && <FieldError message="La photo est obligatoire" />}
            </div>
          </div>

          <Separator className="my-8" />

          <div>
            <Label htmlFor="enfant-motivation">
              Motivation pour rejoindre la section <span className="text-red-700">*</span>
            </Label>
            <p className="mt-1 text-sm text-muted-foreground">
              Expliquez en quelques lignes pourquoi le candidat souhaite devenir Jeune Sapeur-Pompier.
            </p>
            <div className="mt-3">
              <Notice>
                <span className="font-medium text-stone-900">
                  Ce texte doit être rédigé par le candidat lui-même, avec ses propres mots.
                </span>{" "}
                Toute motivation générée par une intelligence artificielle (ChatGPT, etc.) entraînera
                l&apos;élimination immédiate de la candidature.
              </Notice>
            </div>
            <Textarea
              id="enfant-motivation"
              placeholder="Rédigez la motivation ici"
              rows={5}
              value={data.motivation}
              onChange={(e) => update("motivation", e.target.value)}
              className={cn("mt-3 resize-none", showErrors && !data.motivation.trim() && "border-destructive")}
            />
            {showErrors && !data.motivation.trim() && <FieldError message="Champ obligatoire" />}
          </div>

          <Separator className="my-8" />

          <div>
            <h3 className="text-base font-medium text-stone-900">
              Signature du candidat <span className="text-red-700">*</span>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              En signant, vous confirmez que les informations ci-dessus sont exactes et que le candidat
              souhaite candidater à la section JSP d&apos;Astaffort.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="enfant-fait-a">Fait à <span className="text-red-700">*</span></Label>
                <Input
                  id="enfant-fait-a"
                  placeholder="Ville"
                  value={data.faitA}
                  onChange={(e) => update("faitA", e.target.value)}
                  className={cn("mt-1.5", showErrors && !data.faitA.trim() && "border-destructive")}
                />
                {showErrors && !data.faitA.trim() && <FieldError message="Champ obligatoire" />}
              </div>
              <div>
                <Label htmlFor="enfant-fait-le">Le <span className="text-red-700">*</span></Label>
                <Input
                  id="enfant-fait-le"
                  type="date"
                  value={data.faitLe}
                  onChange={(e) => update("faitLe", e.target.value)}
                  className={cn("mt-1.5", showErrors && !data.faitLe && "border-destructive")}
                />
                {showErrors && !data.faitLe && <FieldError message="Champ obligatoire" />}
              </div>
            </div>
            <div className="mt-4">
              <Label>Signature <span className="text-red-700">*</span></Label>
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
