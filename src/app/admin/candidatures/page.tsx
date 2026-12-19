"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { supabase, getUserRole } from "@/lib/supabase";
import { generateCandidaturePDF } from "@/lib/generate-pdf";
import {
  Flame,
  LogOut,
  Search,
  ChevronDown,
  User,
  MapPin,
  Phone,
  Mail,
  School,
  Dumbbell,
  GraduationCap,
  Users,
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  X,
  RefreshCw,
  Download,
  Timer,
  Settings,
  CalendarDays,
  Power,
  Bell,
  Send,
  Trash2,
  Shield,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { SAISON } from "@/content/section";

type CandidatureStatus = "en_attente" | "test_sport" | "acceptee" | "refusee";

interface CandidatureRow {
  id: string;
  created_at: string;
  status: CandidatureStatus;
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
  rgpd_consent: boolean;
  rgpd_consent_at: string | null;
}

function computeAge(dateStr: string): number {
  const birth = new Date(dateStr);
  const today = new Date();
  let a = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) a--;
  return a;
}

const statusConfig: Record<CandidatureStatus, { label: string; color: string; icon: typeof Clock }> = {
  en_attente: { label: "En attente", color: "bg-amber-100 text-amber-700 border-amber-200", icon: Clock },
  test_sport: { label: "Tests sportifs", color: "bg-blue-100 text-blue-700 border-blue-200", icon: Timer },
  acceptee: { label: "Acceptée", color: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle2 },
  refusee: { label: "Refusée", color: "bg-red-100 text-red-700 border-red-200", icon: XCircle },
};

const situationLabels: Record<string, string> = {
  ensemble: "En couple / Mariés / Pacsés",
  separes: "Célibataire",
};

function InfoLine({ icon: Icon, label, value }: { icon: typeof Phone; label: string; value: string }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2.5 py-1">
      <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm">{value}</p>
      </div>
    </div>
  );
}

function PdfDownloadBlock({ candidature }: { candidature: CandidatureRow }) {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState("");

  const handleDownload = async () => {
    setGenerating(true);
    setProgress("Demarrage...");
    try {
      await generateCandidaturePDF(candidature, setProgress);
    } catch {
      setProgress("Erreur lors de la generation");
    } finally {
      setTimeout(() => {
        setGenerating(false);
        setProgress("");
      }, 1500);
    }
  };

  return (
    <div className="rounded-xl border border-dashed p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">Dossier PDF complet</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {generating ? progress : "Recapitulatif + toutes les pieces jointes en un seul fichier"}
          </p>
        </div>
        <button
          onClick={handleDownload}
          disabled={generating}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-lg border px-4 text-sm font-medium transition-all",
            generating
              ? "opacity-60 cursor-wait"
              : "hover:bg-muted hover:scale-[1.02] active:scale-[0.98]"
          )}
        >
          {generating ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
              Generation...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Telecharger
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function CandidatureDetail({
  c,
  onClose,
  onStatusChange,
}: {
  c: CandidatureRow;
  onClose: () => void;
  onStatusChange: (id: string, status: CandidatureStatus) => void;
}) {
  const age = computeAge(c.enfant_date_naissance);
  const status = statusConfig[c.status];
  const StatusIcon = status.icon;

  const docList = [
    { key: "doc_certificat_medical", label: "Certificat médical" },
    { key: "doc_autorisation_soins", label: "Autorisation de soins" },
    { key: "doc_autorisation_parentale", label: "Autorisation parentale" },
    { key: "doc_autorisation_droit_image", label: "Autorisation droit à l'image" },
    { key: "doc_certificat_nage", label: "Certificat 50m nage libre" },
    { key: "doc_bulletins", label: `Bulletins scolaires ${SAISON}` },
  ];

  const resp2HasData = !!(c.resp2_nom || c.resp2_prenom);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative h-full w-full max-w-2xl overflow-y-auto bg-background shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-6 py-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              {new Date(c.created_at).toLocaleDateString("fr-FR")}
            </p>
            <h2 className="text-lg font-bold">{c.enfant_prenom} {c.enfant_nom}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold", status.color)}>
              <StatusIcon className="h-3 w-3" />
              {status.label}
            </div>
            <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="rounded-xl border p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <User className="h-4 w-4 text-primary" />
              Le candidat
            </div>
            <Separator className="my-3" />
            <p className="text-lg font-bold">{c.enfant_prenom} {c.enfant_nom}</p>
            <p className="text-sm text-muted-foreground">
              Né(e) le {new Date(c.enfant_date_naissance).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
              <span className={cn(
                "ml-2 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
                age >= 12 && age <= 14 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
              )}>
                {age} ans
              </span>
            </p>
            <div className="mt-3 grid gap-1 sm:grid-cols-2">
              <InfoLine icon={MapPin} label="Adresse" value={`${c.enfant_adresse}, ${c.enfant_commune}`} />
              <InfoLine icon={Phone} label="Téléphone" value={c.enfant_telephone} />
              <InfoLine icon={Mail} label="E-mail" value={c.enfant_email} />
              <InfoLine icon={School} label="Collège" value={c.enfant_college} />
              {c.enfant_sport && (
                <InfoLine icon={Dumbbell} label="Sport" value={c.enfant_niveau_competition ? `${c.enfant_sport} — ${c.enfant_niveau_competition}` : c.enfant_sport} />
              )}
            </div>
            {c.enfant_motivation && (
              <>
                <Separator className="my-3" />
                <div className="flex items-start gap-2">
                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Motivation</p>
                    <p className="mt-1 text-sm leading-relaxed italic text-foreground/80">&ldquo;{c.enfant_motivation}&rdquo;</p>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="rounded-xl border p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Users className="h-4 w-4 text-primary" />
              Responsables légaux
            </div>
            <Separator className="my-3" />
            <div className="space-y-4">
              <div className="rounded-lg bg-muted/40 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Responsable légal 1</p>
                <p className="mt-1 font-bold">{c.resp1_prenom} {c.resp1_nom}</p>
                <div className="mt-2 grid gap-1 sm:grid-cols-2">
                  <InfoLine icon={MapPin} label="Adresse" value={`${c.resp1_adresse}, ${c.resp1_commune}`} />
                  <InfoLine icon={Phone} label="Téléphone" value={c.resp1_telephone} />
                  <InfoLine icon={Mail} label="E-mail" value={c.resp1_email} />
                </div>
              </div>
              {resp2HasData && (
                <div className="rounded-lg bg-muted/40 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Responsable légal 2</p>
                  <p className="mt-1 font-bold">{c.resp2_prenom} {c.resp2_nom}</p>
                  <div className="mt-2 grid gap-1 sm:grid-cols-2">
                    <InfoLine icon={MapPin} label="Adresse" value={`${c.resp2_adresse}, ${c.resp2_commune}`} />
                    <InfoLine icon={Phone} label="Téléphone" value={c.resp2_telephone} />
                    <InfoLine icon={Mail} label="E-mail" value={c.resp2_email} />
                  </div>
                </div>
              )}
            </div>
            <div className="mt-3 rounded-lg bg-muted/40 px-4 py-2.5">
              <p className="text-xs text-muted-foreground">Situation familiale</p>
              <p className="text-sm font-medium">{situationLabels[c.situation_familiale] || c.situation_familiale}</p>
            </div>
          </div>

          <div className="rounded-xl border p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <FileText className="h-4 w-4 text-primary" />
              Pièces jointes
            </div>
            <Separator className="my-3" />
            <div className="grid gap-2 sm:grid-cols-2">
              {docList.map(({ key, label }) => {
                const hasDoc = !!(c[key as keyof CandidatureRow]);
                return (
                  <div key={key} className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-2">
                    {hasDoc ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                    <span className="text-sm">{label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <CheckCircle2 className="h-4 w-4 text-primary" />
              Consentement RGPD
            </div>
            <Separator className="my-3" />
            {c.rgpd_consent ? (
              <div className="flex items-start gap-3 rounded-lg bg-green-50 border border-green-200 px-4 py-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <div>
                  <p className="text-sm font-semibold text-green-700">
                    Consentement accordé
                  </p>
                  <p className="mt-0.5 text-xs text-green-600">
                    Le représentant légal a autorisé la collecte et le traitement des données personnelles conformément au RGPD.
                  </p>
                  {c.rgpd_consent_at && (
                    <p className="mt-1 text-xs font-medium text-green-700">
                      Date : {new Date(c.rgpd_consent_at).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-3">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-semibold text-red-700">
                    Consentement non enregistré
                  </p>
                  <p className="mt-0.5 text-xs text-red-600">
                    Candidature antérieure à la mise en place du consentement RGPD.
                  </p>
                </div>
              </div>
            )}
          </div>

          <PdfDownloadBlock candidature={c} />

          <div className="rounded-xl border p-5">
            <p className="text-sm font-bold">Décision</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                onClick={() => onStatusChange(c.id, "test_sport")}
                disabled={c.status === "test_sport"}
                className={cn(
                  "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
                  c.status === "test_sport"
                    ? "bg-blue-100 text-blue-700 cursor-default"
                    : "border border-blue-300 text-blue-700 hover:bg-blue-50"
                )}
              >
                <Timer className="h-4 w-4" />
                Tests sportifs
              </button>
              <button
                onClick={() => onStatusChange(c.id, "acceptee")}
                disabled={c.status === "acceptee"}
                className={cn(
                  "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
                  c.status === "acceptee"
                    ? "bg-green-100 text-green-700 cursor-default"
                    : "border border-green-300 text-green-700 hover:bg-green-50"
                )}
              >
                <CheckCircle2 className="h-4 w-4" />
                Accepter
              </button>
              <button
                onClick={() => onStatusChange(c.id, "refusee")}
                disabled={c.status === "refusee"}
                className={cn(
                  "flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-all",
                  c.status === "refusee"
                    ? "bg-red-100 text-red-700 cursor-default"
                    : "border border-red-300 text-red-700 hover:bg-red-50"
                )}
              >
                <XCircle className="h-4 w-4" />
                Refuser
              </button>
              {c.status !== "en_attente" && (
                <button
                  onClick={() => onStatusChange(c.id, "en_attente")}
                  className="flex h-10 items-center justify-center gap-2 rounded-lg border text-sm font-medium text-muted-foreground transition-all hover:bg-muted"
                >
                  <Clock className="h-4 w-4" />
                  Remettre en attente
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SiteConfig {
  candidatures_ouvertes: boolean;
  date_reouverture: string | null;
}

export default function AdminCandidaturesPage() {
  const router = useRouter();
  const [candidatures, setCandidatures] = useState<CandidatureRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<CandidatureStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [config, setConfig] = useState<SiteConfig>({ candidatures_ouvertes: true, date_reouverture: null });
  const [configLoading, setConfigLoading] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [dateInput, setDateInput] = useState("");
  const [subscribers, setSubscribers] = useState<{ id: string; email: string; created_at: string }[]>([]);
  const [subscribersLoading, setSubscribersLoading] = useState(false);
  const [sendingNewsletter, setSendingNewsletter] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<"" | "success" | "error">("");

  const fetchConfig = useCallback(async () => {
    const { data } = await supabase
      .from("site_config")
      .select("candidatures_ouvertes, date_reouverture")
      .eq("id", 1)
      .single();
    if (data) {
      setConfig(data as SiteConfig);
      setDateInput(data.date_reouverture ? data.date_reouverture.slice(0, 10) : "");
    }
  }, []);

  const fetchSubscribers = useCallback(async () => {
    setSubscribersLoading(true);
    const { data } = await supabase
      .from("newsletter_subscribers")
      .select("id, email, created_at")
      .order("created_at", { ascending: false });
    if (data) setSubscribers(data);
    setSubscribersLoading(false);
  }, []);

  const deleteSubscriber = async (id: string) => {
    await supabase.from("newsletter_subscribers").delete().eq("id", id);
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
  };

  const sendNotification = async () => {
    if (subscribers.length === 0) return;
    setSendingNewsletter(true);
    setNewsletterStatus("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/newsletter/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token || ""}`,
        },
        body: JSON.stringify({ emails: subscribers.map((s) => s.email) }),
      });
      if (!res.ok) throw new Error();
      setNewsletterStatus("success");
    } catch {
      setNewsletterStatus("error");
    } finally {
      setSendingNewsletter(false);
    }
  };

  const updateConfig = async (updates: Partial<SiteConfig>) => {
    setConfigLoading(true);
    const newConfig = { ...config, ...updates };
    const { error } = await supabase
      .from("site_config")
      .update(updates)
      .eq("id", 1);
    if (!error) setConfig(newConfig);
    setConfigLoading(false);
  };

  const fetchCandidatures = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("candidatures")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setCandidatures(data as CandidatureRow[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || getUserRole(session.user) !== "admin") {
        router.replace("/admin");
      } else {
        fetchCandidatures();
        fetchConfig();
        fetchSubscribers();
      }
    });
  }, [router, fetchCandidatures, fetchConfig]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/admin");
  };

  const handleStatusChange = async (id: string, status: CandidatureStatus) => {
    const { error } = await supabase
      .from("candidatures")
      .update({ status })
      .eq("id", id);

    if (!error) {
      setCandidatures((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    }
  };

  const filtered = candidatures.filter((c) => {
    const matchesSearch =
      !search ||
      `${c.enfant_prenom} ${c.enfant_nom}`.toLowerCase().includes(search.toLowerCase()) ||
      c.enfant_commune.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || c.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const selected = candidatures.find((c) => c.id === selectedId) || null;

  const counts = {
    all: candidatures.length,
    en_attente: candidatures.filter((c) => c.status === "en_attente").length,
    test_sport: candidatures.filter((c) => c.status === "test_sport").length,
    acceptee: candidatures.filter((c) => c.status === "acceptee").length,
    refusee: candidatures.filter((c) => c.status === "refusee").length,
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
              onClick={() => router.push("/admin/rgpd")}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Shield className="h-3.5 w-3.5" />
              RGPD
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

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-3xl font-bold uppercase tracking-wide">Candidatures</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Saison {SAISON} — {counts.all} candidature{counts.all !== 1 ? "s" : ""} reçue{counts.all !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowConfig(!showConfig)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                showConfig
                  ? "border-primary/30 bg-primary/5 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Settings className="h-3.5 w-3.5" />
              Paramètres
            </button>
            <button
              onClick={fetchCandidatures}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
            >
              <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
              Actualiser
            </button>
          </div>
        </div>

        {showConfig && (
          <div className="mt-6 rounded-xl border bg-card p-5">
            <div className="flex items-center gap-2 text-sm font-bold">
              <Power className="h-4 w-4 text-primary" />
              Ouverture des candidatures
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Contrôlez l&apos;accès au formulaire de candidature pour les visiteurs.
            </p>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateConfig({ candidatures_ouvertes: !config.candidatures_ouvertes })}
                  disabled={configLoading}
                  className={cn(
                    "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50",
                    config.candidatures_ouvertes ? "bg-green-500" : "bg-muted-foreground/30"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                      config.candidatures_ouvertes ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
                <span className={cn(
                  "text-sm font-semibold",
                  config.candidatures_ouvertes ? "text-green-600" : "text-muted-foreground"
                )}>
                  {config.candidatures_ouvertes ? "Candidatures ouvertes" : "Candidatures fermées"}
                </span>
              </div>

              {!config.candidatures_ouvertes && (
                <div className="flex flex-1 items-end gap-3">
                  <div className="flex-1 max-w-xs">
                    <label className="text-xs font-medium text-muted-foreground">
                      <CalendarDays className="mr-1 inline h-3 w-3" />
                      Date de réouverture (optionnel)
                    </label>
                    <input
                      type="date"
                      value={dateInput}
                      onChange={(e) => setDateInput(e.target.value)}
                      className="mt-1 flex h-9 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    />
                  </div>
                  <button
                    onClick={() => updateConfig({
                      date_reouverture: dateInput ? new Date(dateInput).toISOString() : null,
                    })}
                    disabled={configLoading}
                    className="flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
                  >
                    Enregistrer la date
                  </button>
                  {dateInput && (
                    <button
                      onClick={() => {
                        setDateInput("");
                        updateConfig({ date_reouverture: null });
                      }}
                      disabled={configLoading}
                      className="flex h-9 items-center rounded-lg border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                    >
                      Retirer
                    </button>
                  )}
                </div>
              )}
            </div>

            {!config.candidatures_ouvertes && config.date_reouverture && (
              <p className="mt-3 text-xs text-muted-foreground">
                Les visiteurs verront un compte à rebours jusqu&apos;au{" "}
                <span className="font-semibold text-foreground">
                  {new Date(config.date_reouverture).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </p>
            )}
            {!config.candidatures_ouvertes && !config.date_reouverture && (
              <p className="mt-3 text-xs text-muted-foreground">
                Sans date de réouverture, les visiteurs verront simplement que les candidatures sont fermées.
              </p>
            )}
          </div>
        )}

        {showConfig && (
          <div className="mt-4 rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Bell className="h-4 w-4 text-primary" />
                Inscrits à la notification
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                  {subscribers.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {subscribers.length > 0 && (
                  <button
                    onClick={sendNotification}
                    disabled={sendingNewsletter}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-bleu px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-nuit disabled:opacity-50"
                  >
                    {sendingNewsletter ? (
                      <>
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Envoi...
                      </>
                    ) : (
                      <>
                        <Send className="h-3 w-3" />
                        Notifier tout le monde
                      </>
                    )}
                  </button>
                )}
                <button
                  onClick={fetchSubscribers}
                  disabled={subscribersLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  <RefreshCw className={cn("h-3 w-3", subscribersLoading && "animate-spin")} />
                </button>
              </div>
            </div>

            {newsletterStatus === "success" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Notification envoyée à {subscribers.length} adresse{subscribers.length > 1 ? "s" : ""} !
              </div>
            )}
            {newsletterStatus === "error" && (
              <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                <XCircle className="h-3.5 w-3.5" />
                Erreur lors de l&apos;envoi. Vérifiez la clé API Resend.
              </div>
            )}

            {subscribers.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Aucun inscrit pour le moment. Les visiteurs peuvent s&apos;inscrire depuis la page de candidature quand elle est fermée.
              </p>
            ) : (
              <div className="mt-3 max-h-48 overflow-y-auto rounded-lg border">
                {subscribers.map((s) => (
                  <div key={s.id} className="flex items-center justify-between border-b px-3 py-2 last:border-b-0">
                    <div className="flex items-center gap-2">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm">{s.email}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(s.created_at).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <button
                      onClick={() => deleteSubscriber(s.id)}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <p className="text-sm font-medium text-muted-foreground">En attente</p>
            </div>
            <p className="mt-1 text-2xl font-bold">{counts.en_attente}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-blue-500" />
              <p className="text-sm font-medium text-muted-foreground">Tests sportifs</p>
            </div>
            <p className="mt-1 text-2xl font-bold">{counts.test_sport}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <p className="text-sm font-medium text-muted-foreground">Acceptées</p>
            </div>
            <p className="mt-1 text-2xl font-bold">{counts.acceptee}</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <p className="text-sm font-medium text-muted-foreground">Refusées</p>
            </div>
            <p className="mt-1 text-2xl font-bold">{counts.refusee}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un candidat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as CandidatureStatus | "all")}
              className="h-8 appearance-none rounded-lg border border-input bg-transparent pl-3 pr-8 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="all">Tous les statuts</option>
              <option value="en_attente">En attente</option>
              <option value="test_sport">Tests sportifs</option>
              <option value="acceptee">Acceptées</option>
              <option value="refusee">Refusées</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border bg-card">
          <div className="hidden border-b bg-muted/50 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid sm:grid-cols-12 sm:gap-4">
            <div className="col-span-3">Candidat</div>
            <div className="col-span-2">Commune</div>
            <div className="col-span-2">Âge</div>
            <div className="col-span-2">Date</div>
            <div className="col-span-2">Statut</div>
            <div className="col-span-1 text-right">Action</div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center px-5 py-16">
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-muted-foreground">
              {candidatures.length === 0
                ? "Aucune candidature reçue pour le moment."
                : "Aucune candidature trouvée."}
            </div>
          ) : (
            filtered.map((c) => {
              const st = statusConfig[c.status];
              const StIcon = st.icon;
              const age = computeAge(c.enfant_date_naissance);
              return (
                <div
                  key={c.id}
                  className="group grid items-center gap-2 border-b px-5 py-4 transition-colors last:border-b-0 hover:bg-muted/30 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="col-span-3">
                    <p className="font-semibold">{c.enfant_prenom} {c.enfant_nom}</p>
                    <p className="text-xs text-muted-foreground">{c.enfant_college}</p>
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground">{c.enfant_commune}</div>
                  <div className="col-span-2">
                    <span className={cn(
                      "inline-flex rounded-full px-2 py-0.5 text-xs font-semibold",
                      age >= 12 && age <= 14 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    )}>
                      {age} ans
                    </span>
                  </div>
                  <div className="col-span-2 text-sm text-muted-foreground">
                    {new Date(c.created_at).toLocaleDateString("fr-FR")}
                  </div>
                  <div className="col-span-2">
                    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", st.color)}>
                      <StIcon className="h-3 w-3" />
                      {st.label}
                    </span>
                  </div>
                  <div className="col-span-1 flex items-center justify-end gap-1">
                    <button
                      onClick={() => setSelectedId(c.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Voir
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {selected && (
        <CandidatureDetail
          c={selected}
          onClose={() => setSelectedId(null)}
          onStatusChange={handleStatusChange}
        />
      )}

    </div>
  );
}
