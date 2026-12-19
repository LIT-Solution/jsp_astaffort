import { createClient } from "@supabase/supabase-js";
import { URL_SITE } from "@/content/section";
import { NOM_SECTION } from "@/content/section";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_RECIPIENTS = 500;

export async function POST(request: Request) {
  if (!supabaseUrl || !supabaseServiceKey) {
    return Response.json({ error: "Supabase non configuré" }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const { data: { user } } = await supabase.auth.getUser(
    request.headers.get("authorization")?.replace("Bearer ", "") || ""
  );

  if (!user) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }

  if (user.app_metadata?.role !== "admin") {
    return Response.json({ error: "Non autorisé" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Requête invalide" }, { status: 400 });
  }

  const rawEmails = (body as { emails?: unknown })?.emails;
  if (!Array.isArray(rawEmails)) {
    return Response.json({ error: "Requête invalide" }, { status: 400 });
  }

  const emails = [
    ...new Set(
      rawEmails
        .filter((e): e is string => typeof e === "string")
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.length <= 254 && EMAIL_RE.test(e))
    ),
  ];
  if (emails.length === 0) {
    return Response.json({ error: "Aucun destinataire" }, { status: 400 });
  }
  if (emails.length > MAX_RECIPIENTS) {
    return Response.json({ error: "Trop de destinataires" }, { status: 400 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return Response.json({ error: "Clé API Resend non configurée" }, { status: 500 });
  }

  const results = await Promise.allSettled(
    emails.map(async (email) => {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || `${NOM_SECTION} <noreply@resend.dev>`,
          to: email,
          subject: "Les candidatures JSP d'Astaffort sont ouvertes !",
          html: `
            <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
              <div style="text-align: center;">
                <div style="display: inline-block; background: #dc2626; color: white; padding: 12px 16px; border-radius: 12px; font-size: 24px; font-weight: bold;">
                  🔥 JSP
                </div>
              </div>
              <h1 style="text-align: center; margin-top: 24px; font-size: 24px; color: #111;">
                Les candidatures sont ouvertes !
              </h1>
              <p style="text-align: center; color: #666; font-size: 16px; line-height: 1.6;">
                Bonne nouvelle ! Les inscriptions pour rejoindre la section des
                <strong>Jeunes Sapeurs-Pompiers d'Astaffort</strong> sont désormais ouvertes.
              </p>
              <div style="text-align: center; margin-top: 32px;">
                <a href="${URL_SITE}/candidature"
                   style="display: inline-block; background: #dc2626; color: white; text-decoration: none; padding: 14px 32px; border-radius: 999px; font-weight: 600; font-size: 15px;">
                  Déposer ma candidature
                </a>
              </div>
              <p style="text-align: center; margin-top: 32px; color: #999; font-size: 13px;">
                Vous recevez ce mail car vous avez demandé à être notifié de l'ouverture des candidatures
                sur le site des JSP d'Astaffort.
              </p>
            </div>
          `,
        }),
      });
      if (!res.ok) throw new Error(`Resend ${res.status}`);
    })
  );

  const sent = results.filter((r) => r.status === "fulfilled").length;
  const failed = results.length - sent;

  return Response.json({ sent, failed });
}
