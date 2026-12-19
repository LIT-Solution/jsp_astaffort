-- ============================================
-- MIGRATION SÉCURITÉ — JSP Astaffort
-- À exécuter dans Supabase > SQL Editor (une seule fois)
--
-- Corrige :
-- 1. Les RLS qui donnaient un accès total (lecture/écriture/suppression)
--    à TOUT compte authentifié, sans distinguer admin / formateur.
-- 2. L'absence de limite de taille/type de fichier sur le bucket "candidatures".
--
-- Pré-requis : le rôle de chaque compte doit être stocké dans app_metadata
-- (et non user_metadata, qui est modifiable par l'utilisateur lui-même).
-- Voir la section "MIGRATION DES COMPTES EXISTANTS" en bas de ce fichier.
-- ============================================

-- Fonction utilitaire : lit le rôle depuis app_metadata (JWT), jamais depuis
-- user_metadata qui peut être modifié par l'utilisateur via auth.updateUser().
create or replace function public.jwt_role() returns text
language sql stable
as $$
  select auth.jwt() -> 'app_metadata' ->> 'role';
$$;

-- ============================================
-- CANDIDATURES
-- Formateurs et admins peuvent lire. Seuls les admins modifient/suppriment.
-- ============================================

drop policy if exists "Lecture réservée aux admins" on candidatures;
drop policy if exists "Modification réservée aux admins" on candidatures;
drop policy if exists "Suppression réservée aux admins" on candidatures;

create policy "Lecture admins et formateurs"
  on candidatures for select
  to authenticated
  using (public.jwt_role() in ('admin', 'formateur'));

create policy "Modification admins uniquement"
  on candidatures for update
  to authenticated
  using (public.jwt_role() = 'admin')
  with check (public.jwt_role() = 'admin');

create policy "Suppression admins uniquement"
  on candidatures for delete
  to authenticated
  using (public.jwt_role() = 'admin');

-- (la policy d'insertion publique "Insertion publique des candidatures" est inchangée)

-- ============================================
-- SITE_CONFIG
-- Seuls les admins modifient la config.
-- ============================================

drop policy if exists "Modification réservée aux admins" on site_config;

create policy "Modification admins uniquement"
  on site_config for update
  to authenticated
  using (public.jwt_role() = 'admin')
  with check (public.jwt_role() = 'admin');

-- (la policy de lecture publique est inchangée)

-- ============================================
-- NEWSLETTER_SUBSCRIBERS
-- Seuls les admins lisent/suppriment la liste des inscrits.
-- ============================================

drop policy if exists "Lecture admin newsletter" on newsletter_subscribers;
drop policy if exists "Suppression admin newsletter" on newsletter_subscribers;

create policy "Lecture admins uniquement"
  on newsletter_subscribers for select
  to authenticated
  using (public.jwt_role() = 'admin');

create policy "Suppression admins uniquement"
  on newsletter_subscribers for delete
  to authenticated
  using (public.jwt_role() = 'admin');

-- (la policy d'inscription publique est inchangée)

-- ============================================
-- ARTICLES (blog)
-- Seuls les admins créent/modifient/suppriment. Lecture publique inchangée
-- pour les articles publiés ; la prévisualisation des brouillons est
-- désormais réservée aux admins (plus à tout compte authentifié).
-- ============================================

drop policy if exists "Lecture publique des articles" on articles;
drop policy if exists "Création admin articles" on articles;
drop policy if exists "Modification admin articles" on articles;
drop policy if exists "Suppression admin articles" on articles;

create policy "Lecture publique et admin"
  on articles for select
  to anon, authenticated
  using (published = true or public.jwt_role() = 'admin');

create policy "Création admins uniquement"
  on articles for insert
  to authenticated
  with check (public.jwt_role() = 'admin');

create policy "Modification admins uniquement"
  on articles for update
  to authenticated
  using (public.jwt_role() = 'admin')
  with check (public.jwt_role() = 'admin');

create policy "Suppression admins uniquement"
  on articles for delete
  to authenticated
  using (public.jwt_role() = 'admin');

-- ============================================
-- STORAGE — bucket "candidatures" (CV, certificats, photos, signatures)
-- Lecture réservée aux admins et formateurs (upload public inchangé).
-- ============================================

drop policy if exists "Lecture admin storage" on storage.objects;

create policy "Lecture admins et formateurs storage candidatures"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'candidatures' and public.jwt_role() in ('admin', 'formateur'));

-- Limite de taille (10 Mo) et de type de fichier au niveau du bucket lui-même :
-- bloque les uploads qui contournent les vérifications côté client.
update storage.buckets
set file_size_limit = 10485760,
    allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
where id = 'candidatures';

-- ============================================
-- STORAGE — bucket "blog"
-- Upload/suppression réservés aux admins (lecture publique inchangée).
-- ============================================

drop policy if exists "Upload admin blog" on storage.objects;
drop policy if exists "Suppression admin blog" on storage.objects;

create policy "Upload admins uniquement blog"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'blog' and public.jwt_role() = 'admin');

create policy "Suppression admins uniquement blog"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'blog' and public.jwt_role() = 'admin');

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'blog';

-- ============================================
-- MIGRATION DES COMPTES EXISTANTS
-- ============================================
-- app_metadata ne peut être modifié que côté serveur (clé service_role),
-- jamais par l'utilisateur. Pour chaque compte admin existant, exécute :
--
--   update auth.users
--   set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
--   where email = 'adresse-du-compte-admin@exemple.fr';
--
-- Pour chaque compte formateur (optionnel : "formateur" est déjà la valeur
-- par défaut si aucun rôle n'est présent dans app_metadata) :
--
--   update auth.users
--   set raw_app_meta_data = raw_app_meta_data || '{"role": "formateur"}'::jsonb
--   where email = 'adresse-du-compte-formateur@exemple.fr';
--
-- Vérifie ensuite le résultat avec :
--   select email, raw_app_meta_data from auth.users;
--
-- IMPORTANT : ne mets plus à jour le rôle via user_metadata (dans le code
-- ou le dashboard "User Metadata") — seul app_metadata est pris en compte
-- désormais par l'application (voir src/lib/supabase.ts).
