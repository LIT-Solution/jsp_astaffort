"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase, getUserRole } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Flame,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { CONTACT } from "@/content/section";

type Role = null | "admin";

export default function AdminLoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      setError("Identifiants incorrects");
      setLoading(false);
      return;
    }

    const actualRole = getUserRole(data.user);

    if (role === "admin" && actualRole !== "admin") {
      await supabase.auth.signOut();
      setError("Ce compte n'a pas accès à l'espace Administration.");
      setLoading(false);
      return;
    }

    router.push("/admin/candidatures");
  };

  if (!role) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-bleu">
              <Flame className="h-7 w-7 text-white" />
            </div>
            <h1 className="mt-6 font-heading text-2xl font-bold uppercase tracking-wide">
              Espace réservé
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Connectez-vous pour continuer
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-1">
            <button
              onClick={() => setRole("admin")}
              className="group flex flex-col items-center gap-4 rounded-xl border-2 border-border bg-card p-6 transition-all hover:border-bleu hover:shadow-lg hover:shadow-bleu/5 hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-bleu/10 transition-colors group-hover:bg-bleu/20">
                <ShieldCheck className="h-7 w-7 text-bleu" />
              </div>
              <div className="text-center">
                <p className="text-base font-bold">Administration</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Gestion des candidatures, blog et paramètres
                </p>
              </div>
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            En cas de problème d&apos;accès, contactez{" "}
            <a href={`mailto:${CONTACT}`} className="underline underline-offset-2 hover:text-foreground">
              {CONTACT}
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <div className={cn(
            "mx-auto flex h-14 w-14 items-center justify-center rounded-2xl",
            "bg-bleu"
          )}>
            <ShieldCheck className="h-7 w-7 text-white" />
          </div>
          <h1 className="mt-6 font-heading text-2xl font-bold uppercase tracking-wide">
            Administration
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Accès réservé aux responsables de la section JSP
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8">
          <div className="rounded-xl border bg-card p-6">
            <div>
              <Label htmlFor="email">Adresse e-mail</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@exemple.fr"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  className="pl-9"
                  autoFocus
                />
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mot de passe"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                  }}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="mt-3 flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle className="h-3 w-3" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={!email || !password || loading}
              className="mt-4 flex h-10 w-full items-center justify-center rounded-lg bg-bleu text-sm font-medium text-white transition-all hover:bg-nuit disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                "Se connecter"
              )}
            </button>
          </div>
        </form>

        <button
          onClick={() => {
            setRole(null);
            setEmail("");
            setPassword("");
            setError("");
          }}
          className="group mt-6 mx-auto flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          Retour au choix
        </button>
      </div>
    </div>
  );
}
