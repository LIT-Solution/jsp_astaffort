# Site des JSP d'Astaffort

Site vitrine, candidature en ligne et administration (Next.js 16, Tailwind 4, Supabase).

```bash
npm install
cp .env.example .env.local   # renseigner Supabase, Resend, adresse du site
npm run dev                  # http://localhost:3000
npm run lint
```

## Mise en route de la base (une seule fois, à faire par vous)

1. Créer un projet Supabase, puis exécuter `supabase/schema.sql` dans SQL Editor.
   Pour une base déjà en service : `supabase/migrations/` (dans l'ordre).
2. Créer les comptes admin à la main, puis leur donner le rôle dans `app_metadata`
   (requête en bas de `supabase/migrations/01-securite-par-roles.sql`).
3. Dans Supabase : désactiver les inscriptions libres (Authentication > Providers > Email),
   activer le MFA TOTP, vérifier les limites de connexion.
4. Déposer les 4 PDF de la section dans `public/documents/` :
   `certificat-medical-jsp.pdf`, `autorisation-de-soins.pdf`,
   `autorisation-parentale.pdf`, `autorisation-droit-image.pdf`.

## Où modifier quoi

| Fichier | Contenu |
|---|---|
| `src/content/site.ts` | Textes de l'accueil (parcours, étapes pour rejoindre) |
| `src/content/section.ts` | Saison, lieu, e-mail de contact, adresse du site |
| `src/content/faq.ts` | Questions fréquentes |
| `src/app/globals.css` | Couleurs (palette Astaffort lue aussi par Tailwind) |
| `src/app/(site)/` | Pages publiques : accueil, candidature, blog, mentions légales |
| `src/app/admin/` | Administration : candidatures, blog, registre RGPD |
| `src/app/api/newsletter/send/` | Envoi de la notification d'ouverture (rôle admin exigé) |
| `src/components/candidature/` | Étapes du formulaire de candidature |
| `src/lib/` | Supabase, envoi du dossier, génération du PDF |
| `src/proxy.ts` | En-têtes de sécurité (CSP avec nonce) |
| `supabase/` | Base de données neuve et migrations |
