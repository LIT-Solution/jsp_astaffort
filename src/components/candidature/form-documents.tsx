"use client";

import { useState, useRef } from "react";
import { Separator } from "@/components/ui/separator";
import {
  ErrorBanner,
  FieldError,
  Panel,
  PanelHeader,
  PrimaryButton,
  Required,
  StepFooter,
} from "@/components/candidature/ui";
import { Upload, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { SAISON } from "@/content/section";

interface UploadedFile {
  name: string;
  size: number;
  dataUrl: string;
}

export interface FormDocumentsData {
  certificatMedical: UploadedFile | null;
  autorisationSoins: UploadedFile | null;
  autorisationParentale: UploadedFile | null;
  autorisationDroitImage: UploadedFile | null;
  certificatNage: UploadedFile | null;
  bulletins: UploadedFile | null;
}

interface FormDocumentsProps {
  data: FormDocumentsData;
  onChange: (data: FormDocumentsData) => void;
  onNext: () => void;
}

const requiredDocs: { key: keyof FormDocumentsData; label: string; description: string }[] = [
  {
    key: "certificatMedical",
    label: "Certificat médical",
    description: "Certificat de non contre-indication à la pratique du sport et de l'activité de JSP",
  },
  {
    key: "autorisationSoins",
    label: "Autorisation de soins",
    description: "Autorisation de soins remplie et signée par les responsables légaux",
  },
  {
    key: "autorisationParentale",
    label: "Autorisation parentale",
    description: "Autorisation parentale signée pour tout mineur",
  },
  {
    key: "autorisationDroitImage",
    label: "Autorisation droit à l'image",
    description: "Autorisation de droit à l'image signée par les responsables légaux",
  },
  {
    key: "certificatNage",
    label: "Certificat 50m nage libre",
    description: "Attestation de réussite au test de 50 mètres nage libre",
  },
  {
    key: "bulletins",
    label: `Bulletins scolaires ${SAISON}`,
    description: "Bulletins de l'année scolaire en cours au moment de la candidature",
  },
];

const ALLOWED_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function DocUploadSlot({
  label,
  description,
  file,
  onUpload,
  onRemove,
  showError,
}: {
  label: string;
  description: string;
  file: UploadedFile | null;
  onUpload: (file: UploadedFile) => void;
  onRemove: () => void;
  showError: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 10 * 1024 * 1024) return;
    if (!ALLOWED_TYPES.includes(f.type)) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpload({ name: f.name, size: f.size, dataUrl: reader.result });
      }
    };
    reader.readAsDataURL(f);
  };

  return (
    <div
      className={cn(
        "rounded-[10px] border bg-white p-4 transition-colors",
        file ? "border-stone-900/25" : showError ? "border-red-700" : "border-stone-900/10"
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        <div className="flex-1">
          <p className="font-medium text-stone-900">
            {label} <Required />
          </p>
          <p className="mt-0.5 text-sm text-stone-600">{description}</p>
        </div>

        {file ? (
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-emerald-700" strokeWidth={1.5} />
            <span className="max-w-48 truncate text-sm text-stone-900">{file.name}</span>
            <span className="font-mono text-xs text-stone-500">{formatSize(file.size)}</span>
            <button
              type="button"
              aria-label="Retirer le fichier"
              onClick={() => {
                onRemove();
                if (inputRef.current) inputRef.current.value = "";
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-bleu"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-stone-900/15 px-4 text-sm font-medium text-stone-900 transition-colors hover:bg-stone-100"
          >
            <Upload className="h-4 w-4" strokeWidth={1.5} />
            Choisir un fichier
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={handleChange}
        className="hidden"
      />
      {showError && !file && <FieldError message="Ce document est obligatoire" />}
    </div>
  );
}

export function FormDocuments({ data, onChange, onNext }: FormDocumentsProps) {
  const [showErrors, setShowErrors] = useState(false);

  const isComplete = requiredDocs.every((doc) => data[doc.key] !== null);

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
        <PanelHeader
          title="Pièces jointes"
          description="Déposez les documents demandés au format PDF, JPG ou PNG (10 Mo max par fichier)"
        />

        <Separator className="my-6" />

        <div className="flex flex-col gap-3">
          {requiredDocs.map((doc) => (
            <DocUploadSlot
              key={doc.key}
              label={doc.label}
              description={doc.description}
              file={data[doc.key]}
              onUpload={(f) => onChange({ ...data, [doc.key]: f })}
              onRemove={() => onChange({ ...data, [doc.key]: null })}
              showError={showErrors}
            />
          ))}
        </div>

        <p className="mt-6 text-sm text-stone-600">
          Tous les documents sont obligatoires pour compléter le dossier de candidature.
        </p>
      </Panel>

      {showErrors && !isComplete && (
        <ErrorBanner>Veuillez déposer tous les documents obligatoires avant de continuer.</ErrorBanner>
      )}

      <StepFooter>
        <PrimaryButton onClick={handleSubmit}>Étape suivante</PrimaryButton>
      </StepFooter>
    </div>
  );
}
