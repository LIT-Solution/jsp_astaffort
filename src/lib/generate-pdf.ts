import { jsPDF } from "jspdf";
import { PDFDocument } from "pdf-lib";
import { supabase } from "./supabase";
import { CONTACT, SAISON } from "@/content/section";

interface CandidatureRow {
  id: string;
  created_at: string;
  status: string;
  enfant_nom: string;
  enfant_prenom: string;
  enfant_date_naissance: string;
  enfant_adresse: string;
  enfant_commune: string;
  enfant_telephone: string;
  enfant_email: string;
  enfant_college: string;
  enfant_sport: string;
  enfant_niveau_competition: string;
  enfant_motivation: string;
  enfant_photo_url: string;
  enfant_signature: string;
  enfant_fait_a: string;
  enfant_fait_le: string;
  resp1_nom: string;
  resp1_prenom: string;
  resp1_adresse: string;
  resp1_commune: string;
  resp1_telephone: string;
  resp1_email: string;
  resp2_nom: string;
  resp2_prenom: string;
  resp2_adresse: string;
  resp2_commune: string;
  resp2_telephone: string;
  resp2_email: string;
  situation_familiale: string;
  parents_signature: string;
  parents_fait_a: string;
  parents_fait_le: string;
  doc_certificat_medical: string;
  doc_autorisation_soins: string;
  doc_autorisation_parentale: string;
  doc_autorisation_droit_image: string;
  doc_certificat_nage: string;
  doc_bulletins: string;
}

const MARGIN = 20;
const PAGE_W = 210;
const CONTENT_W = PAGE_W - MARGIN * 2;
const RED: [number, number, number] = [200, 30, 30];
const BLACK: [number, number, number] = [20, 20, 20];
const GRAY: [number, number, number] = [120, 120, 120];
const LIGHT_BG: [number, number, number] = [245, 245, 245];

function computeAge(dateStr: string): number {
  const birth = new Date(dateStr);
  const today = new Date();
  let a = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
  return a;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

const situationLabels: Record<string, string> = {
  ensemble: "En couple / Maries / Pacses",
  separes: "Celibataire",
};

const statusLabels: Record<string, string> = {
  en_attente: "En attente",
  test_sport: "Tests sportifs",
  acceptee: "Acceptee",
  refusee: "Refusee",
};

class RecapBuilder {
  private doc: jsPDF;
  private y: number;

  constructor() {
    this.doc = new jsPDF("p", "mm", "a4");
    this.y = MARGIN;
  }

  private checkPage(needed: number) {
    if (this.y + needed > 280) {
      this.doc.addPage();
      this.y = MARGIN;
    }
  }

  private sectionTitle(title: string) {
    this.checkPage(14);
    this.doc.setFillColor(...RED);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 9, "F");
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(11);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(title.toUpperCase(), MARGIN + 4, this.y + 6.5);
    this.y += 13;
    this.doc.setTextColor(...BLACK);
  }

  private fieldRow(label: string, value: string) {
    this.checkPage(8);
    this.doc.setFontSize(8);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(...GRAY);
    this.doc.text(label, MARGIN + 2, this.y);
    this.doc.setTextColor(...BLACK);
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "normal");
    this.doc.text(value || "—", MARGIN + 55, this.y);
    this.y += 6;
  }

  private subTitle(title: string) {
    this.checkPage(10);
    this.doc.setFillColor(...LIGHT_BG);
    this.doc.rect(MARGIN, this.y, CONTENT_W, 7, "F");
    this.doc.setTextColor(...RED);
    this.doc.setFontSize(9);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(title, MARGIN + 3, this.y + 5);
    this.y += 10;
    this.doc.setTextColor(...BLACK);
  }

  private separator() {
    this.doc.setDrawColor(220, 220, 220);
    this.doc.line(MARGIN, this.y, PAGE_W - MARGIN, this.y);
    this.y += 4;
  }

  build(c: CandidatureRow): ArrayBuffer {
    const age = computeAge(c.enfant_date_naissance);

    this.doc.setFillColor(...RED);
    this.doc.rect(0, 0, PAGE_W, 38, "F");
    this.doc.setTextColor(255, 255, 255);
    this.doc.setFontSize(18);
    this.doc.setFont("helvetica", "bold");
    this.doc.text("DOSSIER DE CANDIDATURE", MARGIN, 15);
    this.doc.setFontSize(10);
    this.doc.setFont("helvetica", "normal");
    this.doc.text("Section des Jeunes Sapeurs-Pompiers d'Astaffort", MARGIN, 23);
    this.doc.setFontSize(9);
    this.doc.text(`Saison ${SAISON}`, MARGIN, 29);
    this.doc.setFontSize(8);
    this.doc.text(
      `Candidature deposee le ${formatDate(c.created_at)} | Statut : ${statusLabels[c.status] || c.status}`,
      MARGIN,
      35
    );
    this.y = 46;
    this.doc.setTextColor(...BLACK);

    this.sectionTitle("Le candidat");

    this.doc.setFontSize(14);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(`${c.enfant_prenom} ${c.enfant_nom}`, MARGIN + 2, this.y + 1);
    this.y += 4;
    this.doc.setFontSize(9);
    this.doc.setFont("helvetica", "normal");
    this.doc.setTextColor(...GRAY);
    this.doc.text(`Ne(e) le ${formatDate(c.enfant_date_naissance)} — ${age} ans`, MARGIN + 2, this.y + 2);
    this.y += 9;
    this.doc.setTextColor(...BLACK);

    this.fieldRow("Adresse", `${c.enfant_adresse}, ${c.enfant_commune}`);
    this.fieldRow("Telephone", c.enfant_telephone);
    this.fieldRow("E-mail", c.enfant_email);
    this.fieldRow("College", c.enfant_college);
    if (c.enfant_sport) {
      this.fieldRow(
        "Sport",
        c.enfant_niveau_competition ? `${c.enfant_sport} — ${c.enfant_niveau_competition}` : c.enfant_sport
      );
    }

    this.y += 2;
    this.separator();
    this.doc.setFontSize(8);
    this.doc.setFont("helvetica", "bold");
    this.doc.setTextColor(...RED);
    this.doc.text("MOTIVATION", MARGIN + 2, this.y);
    this.y += 5;
    this.doc.setTextColor(...BLACK);
    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(9);
    const motifLines = this.doc.splitTextToSize(`"${c.enfant_motivation}"`, CONTENT_W - 4);
    this.checkPage(motifLines.length * 4.5 + 5);
    this.doc.text(motifLines, MARGIN + 2, this.y);
    this.y += motifLines.length * 4.5 + 4;

    this.sectionTitle("Responsables legaux");

    this.subTitle("Responsable legal 1");
    this.doc.setFontSize(11);
    this.doc.setFont("helvetica", "bold");
    this.doc.text(`${c.resp1_prenom} ${c.resp1_nom}`, MARGIN + 2, this.y);
    this.y += 6;
    this.fieldRow("Adresse", `${c.resp1_adresse}, ${c.resp1_commune}`);
    this.fieldRow("Telephone", c.resp1_telephone);
    this.fieldRow("E-mail", c.resp1_email);

    if (c.resp2_nom || c.resp2_prenom) {
      this.y += 2;
      this.subTitle("Responsable legal 2");
      this.doc.setFontSize(11);
      this.doc.setFont("helvetica", "bold");
      this.doc.text(`${c.resp2_prenom} ${c.resp2_nom}`, MARGIN + 2, this.y);
      this.y += 6;
      this.fieldRow("Adresse", `${c.resp2_adresse}, ${c.resp2_commune}`);
      this.fieldRow("Telephone", c.resp2_telephone);
      this.fieldRow("E-mail", c.resp2_email);
    }

    this.y += 2;
    this.fieldRow(
      "Situation familiale",
      situationLabels[c.situation_familiale] || c.situation_familiale
    );

    this.y += 4;
    this.sectionTitle("Pieces jointes incluses");

    const docLabels = [
      { key: "doc_certificat_medical" as const, label: "Certificat medical" },
      { key: "doc_autorisation_soins" as const, label: "Autorisation de soins" },
      { key: "doc_autorisation_parentale" as const, label: "Autorisation parentale" },
      { key: "doc_autorisation_droit_image" as const, label: "Autorisation droit a l'image" },
      { key: "doc_certificat_nage" as const, label: "Certificat 50m nage libre" },
      { key: "doc_bulletins" as const, label: `Bulletins scolaires ${SAISON}` },
    ];

    for (const { key, label } of docLabels) {
      this.checkPage(7);
      const hasDoc = !!c[key];
      this.doc.setFontSize(10);
      this.doc.setFont("helvetica", "normal");
      if (hasDoc) {
        this.doc.setTextColor(34, 139, 34);
        this.doc.text("[OK]", MARGIN + 2, this.y);
        this.doc.setTextColor(...BLACK);
        this.doc.text(`${label} — voir annexe`, MARGIN + 16, this.y);
      } else {
        this.doc.setTextColor(200, 30, 30);
        this.doc.text("[X]", MARGIN + 2, this.y);
        this.doc.setTextColor(...BLACK);
        this.doc.text(`${label} — non fourni`, MARGIN + 16, this.y);
      }
      this.y += 7;
    }

    this.y += 6;
    this.checkPage(15);
    this.doc.setDrawColor(...RED);
    this.doc.setLineWidth(0.5);
    this.doc.line(MARGIN, this.y, PAGE_W - MARGIN, this.y);
    this.y += 5;
    this.doc.setFontSize(7);
    this.doc.setTextColor(...GRAY);
    this.doc.text(
      "Document genere depuis l'espace administration des JSP d'Astaffort.",
      MARGIN,
      this.y
    );
    this.y += 4;
    this.doc.text(`Contact : ${CONTACT}`, MARGIN, this.y);

    return this.doc.output("arraybuffer");
  }
}

async function fetchStorageFile(path: string): Promise<ArrayBuffer | null> {
  const { data, error } = await supabase.storage.from("candidatures").download(path);
  if (error || !data) return null;
  return data.arrayBuffer();
}

function createSeparatorPage(title: string): ArrayBuffer {
  const doc = new jsPDF("p", "mm", "a4");
  doc.setFillColor(...RED);
  doc.rect(0, 0, PAGE_W, 297, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text(title.toUpperCase(), PAGE_W / 2, 140, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("JSP d'Astaffort — Dossier de candidature", PAGE_W / 2, 155, { align: "center" });
  return doc.output("arraybuffer");
}

async function imageToPage(imageBytes: ArrayBuffer, ext: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4

  let img;
  if (ext === "png") {
    img = await doc.embedPng(imageBytes);
  } else {
    img = await doc.embedJpg(imageBytes);
  }

  const { width, height } = img.scale(1);
  const pageW = 595.28 - 80;
  const pageH = 841.89 - 80;
  const scale = Math.min(pageW / width, pageH / height, 1);
  const scaledW = width * scale;
  const scaledH = height * scale;

  page.drawImage(img, {
    x: (595.28 - scaledW) / 2,
    y: (841.89 - scaledH) / 2,
    width: scaledW,
    height: scaledH,
  });

  return doc.save();
}

const DOC_ENTRIES: { key: string; label: string }[] = [
  { key: "doc_certificat_medical", label: "Certificat medical" },
  { key: "doc_autorisation_soins", label: "Autorisation de soins" },
  { key: "doc_autorisation_parentale", label: "Autorisation parentale" },
  { key: "doc_autorisation_droit_image", label: "Autorisation droit a l'image" },
  { key: "doc_certificat_nage", label: "Certificat 50m nage libre" },
  { key: "doc_bulletins", label: `Bulletins scolaires ${SAISON}` },
];

export async function generateCandidaturePDF(
  c: CandidatureRow,
  onProgress?: (msg: string) => void
) {
  const log = onProgress || (() => {});

  log("Generation du recapitulatif...");
  const recapBytes = new RecapBuilder().build(c);

  const mergedPdf = await PDFDocument.create();

  const recapDoc = await PDFDocument.load(recapBytes);
  const recapPages = await mergedPdf.copyPages(recapDoc, recapDoc.getPageIndices());
  for (const p of recapPages) mergedPdf.addPage(p);

  for (const { key, label } of DOC_ENTRIES) {
    const storagePath = c[key as keyof CandidatureRow] as string;
    if (!storagePath) continue;

    log(`Telechargement : ${label}...`);
    const fileBytes = await fetchStorageFile(storagePath);
    if (!fileBytes) continue;

    const sepBytes = createSeparatorPage(label);
    const sepDoc = await PDFDocument.load(sepBytes);
    const sepPages = await mergedPdf.copyPages(sepDoc, sepDoc.getPageIndices());
    for (const p of sepPages) mergedPdf.addPage(p);

    const ext = storagePath.split(".").pop()?.toLowerCase() || "";

    if (ext === "pdf") {
      try {
        const pdfDoc = await PDFDocument.load(fileBytes);
        const pages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices());
        for (const p of pages) mergedPdf.addPage(p);
      } catch {
        log(`Impossible de lire le PDF : ${label}`);
      }
    } else if (["jpg", "jpeg", "png", "webp"].includes(ext)) {
      try {
        const imgExt = ext === "png" ? "png" : "jpg";
        const imgPdfBytes = await imageToPage(fileBytes, imgExt);
        const imgDoc = await PDFDocument.load(imgPdfBytes);
        const pages = await mergedPdf.copyPages(imgDoc, imgDoc.getPageIndices());
        for (const p of pages) mergedPdf.addPage(p);
      } catch {
        log(`Impossible de lire l'image : ${label}`);
      }
    }
  }

  log("Finalisation du PDF...");
  const finalBytes = await mergedPdf.save();
  const blob = new Blob([finalBytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `dossier-${c.enfant_nom}-${c.enfant_prenom}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
  log("Termine !");
}
