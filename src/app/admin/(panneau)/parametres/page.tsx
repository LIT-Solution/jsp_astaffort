"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { CheckCircle2, Mail, RefreshCw, Send, Trash2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SiteConfig {
  candidatures_ouvertes: boolean;
  date_reouverture: string | null;
}

interface Inscrit {
  id: string;
  email: string;
  created_at: string;
}

export default function AdminParametresPage() {
  const [config, setConfig] = useState<SiteConfig>({ candidatures_ouvertes: true, date_reouverture: null });
  const [configLoading, setConfigLoading] = useState(false);
  const [dateInput, setDateInput] = useState("");
  const [subscribers, setSubscribers] = useState<Inscrit[]>([]);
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

  useEffect(() => {
    // la session est vérifiée par le layout ; on attend qu'elle soit chargée avant de lire la base
    supabase.auth.getSession().then(() => {
      fetchConfig();
      fetchSubscribers();
    });
  }, [fetchConfig, fetchSubscribers]);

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
    const { error } = await supabase.from("site_config").update(updates).eq("id", 1);
    if (!error) setConfig((c) => ({ ...c, ...updates }));
    setConfigLoading(false);
  };

  const ouvertes = config.candidatures_ouvertes;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">
      <h1 className="font-heading text-3xl font-semibold">Paramètres</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Ouverture des candidatures et notification des personnes en attente
      </p>

      <section className="mt-8 rounded-xl border bg-card p-6">
        <h2 className="text-base font-semibold">Ouverture des candidatures</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Contrôle l&apos;accès au formulaire pour les visiteurs.
        </p>

        <div className="mt-5 flex items-center gap-3">
          <button
            role="switch"
            aria-checked={ouvertes}
            aria-label="Candidatures ouvertes"
            onClick={() => updateConfig({ candidatures_ouvertes: !ouvertes })}
            disabled={configLoading}
            className={cn(
              "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors disabled:opacity-50",
              ouvertes ? "bg-bleu" : "bg-stone-300"
            )}
          >
            <span
              className={cn(
                "inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                ouvertes ? "translate-x-6" : "translate-x-1"
              )}
            />
          </button>
          <span className="text-sm font-medium">
            {ouvertes ? "Candidatures ouvertes" : "Candidatures fermées"}
          </span>
        </div>

        {!ouvertes && (
          <div className="mt-5 border-t pt-5">
            <label htmlFor="date-reouverture" className="text-sm font-medium">
              Date de réouverture <span className="font-normal text-muted-foreground">(facultatif)</span>
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <input
                id="date-reouverture"
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <button
                onClick={() =>
                  updateConfig({ date_reouverture: dateInput ? new Date(dateInput).toISOString() : null })
                }
                disabled={configLoading}
                className="h-9 rounded-lg bg-bleu px-4 text-sm font-medium text-white transition-colors hover:bg-nuit disabled:opacity-50"
              >
                Enregistrer
              </button>
              {dateInput && (
                <button
                  onClick={() => {
                    setDateInput("");
                    updateConfig({ date_reouverture: null });
                  }}
                  disabled={configLoading}
                  className="h-9 rounded-lg border px-3 text-sm text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
                >
                  Retirer
                </button>
              )}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              {config.date_reouverture
                ? `Les visiteurs voient un compte à rebours jusqu'au ${new Date(config.date_reouverture).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}.`
                : "Sans date, les visiteurs voient seulement que les candidatures sont fermées."}
            </p>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              Inscrits à la notification{" "}
              <span className="ml-1 font-mono text-sm font-normal tabular-nums text-muted-foreground">
                {subscribers.length}
              </span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Adresses laissées sur la page de candidature quand elle est fermée.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchSubscribers}
              disabled={subscribersLoading}
              aria-label="Actualiser la liste"
              className="flex h-9 w-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              <RefreshCw className={cn("h-4 w-4", subscribersLoading && "animate-spin")} />
            </button>
            {subscribers.length > 0 && (
              <button
                onClick={sendNotification}
                disabled={sendingNewsletter}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-bleu px-4 text-sm font-medium text-white transition-colors hover:bg-nuit disabled:opacity-50"
              >
                {sendingNewsletter ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Prévenir les inscrits
              </button>
            )}
          </div>
        </div>

        {newsletterStatus === "success" && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-green-700" />
            Notification envoyée à {subscribers.length} adresse{subscribers.length > 1 ? "s" : ""}
          </p>
        )}
        {newsletterStatus === "error" && (
          <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            <XCircle className="h-4 w-4" />
            L&apos;envoi a échoué. Vérifiez la clé Resend.
          </p>
        )}

        {subscribers.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Aucun inscrit pour le moment.</p>
        ) : (
          <ul className="mt-4 max-h-72 divide-y overflow-y-auto rounded-lg border">
            {subscribers.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                  <span className="truncate text-sm">{s.email}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {new Date(s.created_at).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <button
                  onClick={() => deleteSubscriber(s.id)}
                  aria-label={`Supprimer ${s.email}`}
                  className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
