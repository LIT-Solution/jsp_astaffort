"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, FileText, LogOut, Settings, Shield, Users } from "lucide-react";
import { supabase, getUserRole } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const onglets = [
  { href: "/admin/candidatures", label: "Candidatures", icon: Users },
  { href: "/admin/blog", label: "Blog", icon: FileText },
  { href: "/admin/rgpd", label: "RGPD", icon: Shield },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export default function PanneauLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pret, setPret] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session || getUserRole(session.user) !== "admin") router.replace("/admin");
      else setPret(true);
    });
  }, [router]);

  const deconnexion = async () => {
    await supabase.auth.signOut();
    router.push("/admin");
  };

  return (
    <div className="min-h-screen bg-muted/30 md:pl-60">
      <aside className="flex flex-col bg-nuit text-white md:fixed md:inset-y-0 md:left-0 md:w-60">
        <div className="flex items-center gap-3 px-4 py-4 md:px-5 md:py-6">
          <Image src="/logo.png" alt="" width={28} height={35} className="h-9 w-auto" />
          <div className="leading-tight">
            <p className="text-sm font-medium">JSP Astaffort</p>
            <p className="text-xs text-white/60">Administration</p>
          </div>
        </div>

        <nav
          aria-label="Administration"
          className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0"
        >
          {onglets.map(({ href, label, icon: Icon }) => {
            const actif = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={actif ? "page" : undefined}
                className={cn(
                  "relative flex h-10 shrink-0 items-center gap-3 rounded-lg px-3 text-sm transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-jaune",
                  actif
                    ? "bg-white/10 text-white before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-jaune"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden flex-col gap-1 border-t border-white/10 p-3 md:flex">
          <Link
            href="/"
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={1.5} />
            Voir le site
          </Link>
          <button
            onClick={deconnexion}
            className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="min-w-0">{pret ? children : null}</main>

      <button
        onClick={deconnexion}
        className="fixed bottom-4 right-4 flex h-10 items-center gap-2 rounded-lg bg-nuit px-3 text-sm text-white md:hidden"
      >
        <LogOut className="h-4 w-4" strokeWidth={1.5} />
        Déconnexion
      </button>
    </div>
  );
}
