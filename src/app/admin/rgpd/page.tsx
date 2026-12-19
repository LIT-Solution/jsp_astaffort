"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, getUserRole } from "@/lib/supabase";
import { jsPDF } from "jspdf";
import {
  Flame,
  LogOut,
  FileText,
  Download,
  Shield,
  Users,
  ArrowLeft,
  Mail,
  CheckCircle2,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { CONTACT } from "@/content/section";

const ORG = {
  name: "Section des Jeunes Sapeurs-Pompiers d'Astaffort",
  siren: "[À COMPLÉTER]",
  address: "[À COMPLÉTER]",
  email: CONTACT,
  responsable: "[À COMPLÉTER]",
};

interface Treatment {
  name: string;
  purpose: string;
  legalBasis: string;
  dataSubjects: string;
  dataCategories: string[];
  recipients: string[];
  transfers: string;
  retention: string;
  security: string[];
}

const treatments: Treatment[] = [
  {
    name: "Gestion des candidatures JSP",
    purpose:
      "Réception, instruction et suivi des candidatures des jeunes souhaitant intégrer la section JSP. Communication avec les familles dans le cadre du recrutement.",
    legalBasis:
      "Consentement explicite des représentants légaux (article 6.1.a du RGPD) — recueilli par case à cocher obligatoire avec horodatage.",
    dataSubjects: "Candidats mineurs (12 à 14 ans) et leurs représentants légaux",
    dataCategories: [
      "État civil du candidat : nom, prénom, date de naissance",
      "Coordonnées du candidat : adresse, commune, téléphone, e-mail",
      "Scolarité : collège, sport pratiqué, niveau de compétition",
      "Motivation du candidat (texte libre)",
      "Photo d'identité et signature électronique du candidat",
      "État civil des représentants légaux : nom, prénom",
      "Coordonnées des représentants légaux : adresse, commune, téléphone, e-mail",
      "Situation familiale",
      "Signature électronique des représentants légaux",
      "Documents justificatifs : certificat médical, autorisation parentale, certificat de nage, bulletins scolaires, déclaration des représentants légaux",
    ],
    recipients: [
      "Animateurs et membres du bureau de l'association",
      "[À COMPLÉTER : autres destinataires éventuels]",
    ],
    transfers: "[À COMPLÉTER : région d'hébergement Supabase et transferts éventuels hors Union européenne]",
    retention:
      "[À COMPLÉTER : durées de conservation décidées par l'association]",
    security: [
      "Accès restreint par authentification (admin uniquement)",
      "Stockage chiffré sur serveurs Supabase",
      "Row Level Security (RLS) sur toutes les tables",
      "Documents stockés dans un bucket privé (non public)",
      "Consentement RGPD horodaté en base de données",
    ],
  },
  {
    name: "Notification d'ouverture des candidatures",
    purpose:
      "Permettre aux visiteurs de s'inscrire pour être notifiés par e-mail lors de l'ouverture de la période de candidature.",
    legalBasis: "Consentement (article 6.1.a du RGPD) — inscription volontaire via formulaire.",
    dataSubjects: "Visiteurs du site souhaitant être notifiés",
    dataCategories: ["Adresse e-mail"],
    recipients: ["Membres du bureau de l'association"],
    transfers: "[À COMPLÉTER : lieu de traitement chez Resend et garanties de transfert hors Union européenne]",
    retention: "Jusqu'à désinscription ou suppression manuelle par un administrateur.",
    security: [
      "Accès restreint aux administrateurs authentifiés",
      "Possibilité de suppression individuelle par l'administrateur",
    ],
  },
];

function generateRegistrePDF() {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = 20;

  const checkPage = (needed: number) => {
    if (y + needed > 270) {
      doc.addPage();
      y = 20;
    }
  };

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("REGISTRE DES ACTIVITÉS DE TRAITEMENT", margin, y);
  y += 8;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Article 30 du Règlement Général sur la Protection des Données (RGPD)", margin, y);
  y += 12;

  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setFontSize(10);
  const orgLines = [
    ["Responsable de traitement", ORG.responsable],
    ["Organisation", ORG.name],
    ["SIREN", ORG.siren],
    ["Adresse", ORG.address],
    ["Contact DPD", ORG.email],
    ["Date d'édition", new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })],
  ];

  for (const [label, value] of orgLines) {
    checkPage(6);
    doc.setFont("helvetica", "bold");
    doc.text(`${label} :`, margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(value, margin + 50, y);
    y += 6;
  }

  y += 6;

  for (const t of treatments) {
    checkPage(30);
    doc.setDrawColor(200, 200, 200);
    doc.line(margin, y, pageWidth - margin, y);
    y += 8;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(t.name, margin, y);
    y += 8;

    const sections: [string, string | string[]][] = [
      ["Finalité du traitement", t.purpose],
      ["Base légale", t.legalBasis],
      ["Personnes concernées", t.dataSubjects],
      ["Catégories de données", t.dataCategories],
      ["Destinataires", t.recipients],
      ["Transferts hors UE", t.transfers],
      ["Durée de conservation", t.retention],
      ["Mesures de sécurité", t.security],
    ];

    for (const [label, content] of sections) {
      checkPage(12);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(label, margin, y);
      y += 5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);

      if (Array.isArray(content)) {
        for (const item of content) {
          checkPage(5);
          const lines = doc.splitTextToSize(`• ${item}`, contentWidth - 4);
          doc.text(lines, margin + 4, y);
          y += lines.length * 4.5;
        }
      } else {
        const lines = doc.splitTextToSize(content, contentWidth);
        checkPage(lines.length * 4.5);
        doc.text(lines, margin, y);
        y += lines.length * 4.5;
      }

      y += 3;
    }

    y += 4;
  }

  checkPage(20);
  doc.setDrawColor(200, 200, 200);
  doc.line(margin, y, pageWidth - margin, y);
  y += 10;
  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.text(
    "Document généré automatiquement. Ce registre doit être mis à jour en cas de modification des traitements.",
    margin,
    y
  );

  doc.save(`registre-traitements-rgpd-${new Date().toISOString().slice(0, 10)}.pdf`);
}

interface ConsentStats {
  total: number;
  withConsent: number;
  withoutConsent: number;
}

export default function AdminRGPDPage() {
  const router = useRouter();
  const [stats, setStats] = useState<ConsentStats>({ total: 0, withConsent: 0, withoutConsent: 0 });

  const fetchStats = useCallback(async () => {
    const { data } = await supabase
      .from("candidatures")
      .select("rgpd_consent");
    if (data) {
      setStats({
        total: data.length,
        withConsent: data.filter((c) => c.rgpd_consent).length,
        withoutConsent: data.filter((c) => !c.rgpd_consent).length,
      });
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || getUserRole(session.user) !== "admin") {
        router.replace("/admin");
      } else {
        fetchStats();
      }
    });
  }, [router, fetchStats]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin");
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-40 border-b bg-background">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-bleu">
              <Flame className="h-4 w-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight">JSP Astaffort</p>
              <p className="text-[11px] text-muted-foreground">Administration</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push("/admin/candidatures")}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Users className="h-3.5 w-3.5" />
              Candidatures
            </button>
            <button
              onClick={() => router.push("/admin/blog")}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <FileText className="h-3.5 w-3.5" />
              Blog
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <button
          onClick={() => router.push("/admin/candidatures")}
          className="group mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Retour aux candidatures
        </button>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Shield className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="font-heading text-2xl font-bold uppercase tracking-wide sm:text-3xl">
                  Registre RGPD
                </h1>
                <p className="text-sm text-muted-foreground">
                  Registre des activités de traitement — Article 30 du RGPD
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={generateRegistrePDF}
            className="inline-flex items-center gap-2 rounded-lg bg-bleu px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-nuit"
          >
            <Download className="h-4 w-4" />
            Exporter en PDF
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium text-muted-foreground">Candidatures totales</p>
            </div>
            <p className="mt-1 text-2xl font-bold">{stats.total}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <p className="text-sm font-medium text-muted-foreground">Avec consentement</p>
            </div>
            <p className="mt-1 text-2xl font-bold text-green-600">{stats.withConsent}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-amber-500" />
              <p className="text-sm font-medium text-muted-foreground">Sans consentement</p>
            </div>
            <p className="mt-1 text-2xl font-bold text-amber-600">{stats.withoutConsent}</p>
            {stats.withoutConsent > 0 && (
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Candidatures antérieures au consentement RGPD
              </p>
            )}
          </div>
        </div>

        <div className="mt-8 rounded-xl border bg-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Shield className="h-4 w-4 text-primary" />
            Responsable de traitement
          </div>
          <Separator className="my-4" />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Organisation</p>
              <p className="text-sm font-medium">{ORG.name}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">SIREN</p>
              <p className="text-sm font-medium">{ORG.siren}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Responsable</p>
              <p className="text-sm font-medium">{ORG.responsable}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Adresse</p>
              <p className="text-sm font-medium">{ORG.address}</p>
            </div>
            <div className="flex items-center gap-2">
              <div>
                <p className="text-xs text-muted-foreground">Contact DPD</p>
                <p className="text-sm font-medium">{ORG.email}</p>
              </div>
              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
          </div>
        </div>

        {treatments.map((t, idx) => (
          <div key={idx} className="mt-6 rounded-xl border bg-card p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                {idx + 1}
              </span>
              <h2 className="text-base font-bold sm:text-lg">{t.name}</h2>
            </div>
            <Separator className="my-4" />

            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Finalité du traitement
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{t.purpose}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Base légale
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">{t.legalBasis}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Personnes concernées
                </p>
                <p className="mt-1.5 text-sm">{t.dataSubjects}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Catégories de données
                </p>
                <ul className="mt-1.5 space-y-1">
                  {t.dataCategories.map((cat, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/40" />
                      {cat}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Destinataires
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {t.recipients.map((r, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/40" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Transferts hors UE
                  </p>
                  <p className="mt-1.5 text-sm">{t.transfers}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Durée de conservation
                </p>
                <p className="mt-1.5 text-sm">{t.retention}</p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Mesures de sécurité
                </p>
                <ul className="mt-1.5 space-y-1">
                  {t.security.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-500" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}

        <div className="mt-8 rounded-lg border border-dashed p-4 text-center text-xs text-muted-foreground">
          Ce registre est conforme à l&apos;article 30 du RGPD. Il doit être mis à jour en cas de modification des traitements de données personnelles.
          <br />
          Dernière édition : {new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
        </div>
      </div>
    </div>
  );
}
