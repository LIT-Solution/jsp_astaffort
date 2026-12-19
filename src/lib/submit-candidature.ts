import { supabase } from "./supabase";
import type { FormEnfantData } from "@/components/candidature/form-enfant";
import type { FormDocumentsData } from "@/components/candidature/form-documents";

interface ParentsData {
  responsable1: { nom: string; prenom: string; adresse: string; commune: string; telephone: string; email: string };
  responsable2: { nom: string; prenom: string; adresse: string; commune: string; telephone: string; email: string };
  situationFamiliale: string;
  faitA: string;
  faitLe: string;
  signature: string;
}

const EXT_BY_MIME: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

// L'extension est déduite du type MIME autorisé, jamais du nom de fichier
// fourni par l'utilisateur (évite les chemins forgés et les extensions piégées).
async function uploadFile(
  bucket: string,
  folder: string,
  name: string,
  dataUrl: string
): Promise<string> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = EXT_BY_MIME[blob.type];
  if (!ext) throw new Error("Type de fichier non autorisé");
  if (blob.size > MAX_FILE_SIZE) throw new Error("Fichier trop volumineux (10 Mo maximum)");
  const path = `${folder}/${name}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: blob.type,
    upsert: false,
  });
  if (error) throw new Error("Échec de l'envoi d'un fichier. Veuillez réessayer.");
  return path;
}

export async function submitCandidature(
  enfant: FormEnfantData,
  parents: ParentsData,
  documents: FormDocumentsData,
  rgpdConsent: boolean = false
) {
  const candidatureId = crypto.randomUUID();
  const prefix = `${candidatureId}`;

  let photoUrl = "";
  if (enfant.photo) {
    photoUrl = await uploadFile("candidatures", prefix, "photo", enfant.photo);
  }

  const docUrls: Record<string, string> = {};
  const docKeys: (keyof FormDocumentsData)[] = [
    "certificatMedical",
    "autorisationSoins",
    "autorisationParentale",
    "autorisationDroitImage",
    "certificatNage",
    "bulletins",
  ];

  for (const key of docKeys) {
    const file = documents[key];
    if (file) {
      docUrls[key] = await uploadFile("candidatures", prefix, key, file.dataUrl);
    }
  }

  let enfantSignatureUrl = "";
  if (enfant.signature) {
    enfantSignatureUrl = await uploadFile("candidatures", prefix, "signature_enfant", enfant.signature);
  }

  let parentsSignatureUrl = "";
  if (parents.signature) {
    parentsSignatureUrl = await uploadFile("candidatures", prefix, "signature_parents", parents.signature);
  }

  const { error } = await supabase.from("candidatures").insert({
    id: candidatureId,
    enfant_nom: enfant.nom,
    enfant_prenom: enfant.prenom,
    enfant_date_naissance: enfant.dateNaissance,
    enfant_adresse: enfant.adresse,
    enfant_commune: enfant.commune,
    enfant_telephone: enfant.telephone,
    enfant_email: enfant.email,
    enfant_college: enfant.college,
    enfant_sport: enfant.sport,
    enfant_niveau_competition: enfant.niveauCompetition,
    enfant_motivation: enfant.motivation,
    enfant_photo_url: photoUrl,
    enfant_signature: enfantSignatureUrl,
    enfant_fait_a: enfant.faitA,
    enfant_fait_le: enfant.faitLe || null,
    resp1_nom: parents.responsable1.nom,
    resp1_prenom: parents.responsable1.prenom,
    resp1_adresse: parents.responsable1.adresse,
    resp1_commune: parents.responsable1.commune,
    resp1_telephone: parents.responsable1.telephone,
    resp1_email: parents.responsable1.email,
    resp2_nom: parents.responsable2.nom,
    resp2_prenom: parents.responsable2.prenom,
    resp2_adresse: parents.responsable2.adresse,
    resp2_commune: parents.responsable2.commune,
    resp2_telephone: parents.responsable2.telephone,
    resp2_email: parents.responsable2.email,
    situation_familiale: parents.situationFamiliale,
    parents_signature: parentsSignatureUrl,
    parents_fait_a: parents.faitA,
    parents_fait_le: parents.faitLe || null,
    doc_certificat_medical: docUrls.certificatMedical || "",
    doc_autorisation_soins: docUrls.autorisationSoins || "",
    doc_autorisation_parentale: docUrls.autorisationParentale || "",
    doc_autorisation_droit_image: docUrls.autorisationDroitImage || "",
    doc_certificat_nage: docUrls.certificatNage || "",
    doc_bulletins: docUrls.bulletins || "",
    rgpd_consent: rgpdConsent,
    rgpd_consent_at: rgpdConsent ? new Date().toISOString() : null,
  });

  if (error) throw new Error("Erreur lors de l'envoi de la candidature. Veuillez réessayer.");

  return candidatureId;
}
