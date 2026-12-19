-- ============================================
-- BASE DE DONNÉES NEUVE — JSP Astaffort
-- À exécuter UNE SEULE FOIS dans Supabase > SQL Editor, sur un projet vide.
-- Regroupe le schéma, la sécurité par rôle (admin / formateur lu dans app_metadata)
-- et le durcissement des insertions publiques de la source JSP Astaffort.
-- Pour une base déjà en service, utiliser plutôt supabase/migrations/.
-- ============================================

-- ============================================
-- SCHÉMA
-- ============================================

-- Table principale des candidatures
create table candidatures (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  status text default 'en_attente' not null check (status in ('en_attente', 'test_sport', 'acceptee', 'refusee')),

  -- Infos enfant
  enfant_nom text not null,
  enfant_prenom text not null,
  enfant_date_naissance date not null,
  enfant_adresse text not null,
  enfant_commune text not null,
  enfant_telephone text not null,
  enfant_email text not null,
  enfant_college text not null,
  enfant_sport text default '',
  enfant_niveau_competition text default '',
  enfant_motivation text not null,
  enfant_photo_url text default '',
  enfant_signature text default '',
  enfant_fait_a text default '',
  enfant_fait_le date,

  -- Responsable légal 1
  resp1_nom text not null,
  resp1_prenom text not null,
  resp1_adresse text not null,
  resp1_commune text not null,
  resp1_telephone text not null,
  resp1_email text not null,

  -- Responsable légal 2 (facultatif)
  resp2_nom text default '',
  resp2_prenom text default '',
  resp2_adresse text default '',
  resp2_commune text default '',
  resp2_telephone text default '',
  resp2_email text default '',

  -- Situation familiale et signature parents
  situation_familiale text not null,
  parents_signature text default '',
  parents_fait_a text default '',
  parents_fait_le date,

  -- Documents (URLs dans le storage)
  doc_certificat_medical text default '',
  doc_autorisation_soins text default '',
  doc_autorisation_parentale text default '',
  doc_autorisation_droit_image text default '',
  doc_certificat_nage text default '',
  doc_bulletins text default '',

  -- Consentement RGPD
  rgpd_consent boolean default false not null,
  rgpd_consent_at timestamptz,
  rgpd_consent_ip text default ''
);

-- Index pour les requêtes fréquentes
create index idx_candidatures_status on candidatures (status);
create index idx_candidatures_created_at on candidatures (created_at desc);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

alter table candidatures enable row level security;

-- ============================================
-- STORAGE BUCKET
-- ============================================
-- À créer manuellement dans Supabase > Storage :
-- 1. Créer un bucket nommé "candidatures" (public: false)
-- 2. Ajouter cette policy dans SQL Editor :

insert into storage.buckets (id, name, public)
values ('candidatures', 'candidatures', false)
on conflict (id) do nothing;

-- ============================================
-- CONFIGURATION DU SITE
-- ============================================

create table site_config (
  id int primary key default 1 check (id = 1),
  candidatures_ouvertes boolean default false not null,
  date_reouverture timestamptz
);

insert into site_config (id, candidatures_ouvertes, date_reouverture)
values (1, true, null);

alter table site_config enable row level security;

-- Tout le monde peut lire la config (pour afficher le statut sur la page publique)
create policy "Lecture publique de la config"
  on site_config for select
  to anon, authenticated
  using (true);

-- ============================================
-- NEWSLETTER / NOTIFICATIONS
-- ============================================

create table newsletter_subscribers (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  created_at timestamptz default now() not null
);

create index idx_newsletter_email on newsletter_subscribers (email);

alter table newsletter_subscribers enable row level security;

-- ============================================
-- BLOG / ARTICLES
-- ============================================

create table articles (
  id uuid default gen_random_uuid() primary key,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null,
  title text not null,
  slug text not null unique,
  content text not null default '',
  excerpt text not null default '',
  category text not null default 'Actualité',
  layout text not null default 'classique',
  images text[] default '{}',
  published boolean default false not null
);

create index idx_articles_slug on articles (slug);
create index idx_articles_published on articles (published, created_at desc);

alter table articles enable row level security;

-- Storage bucket pour les images du blog
insert into storage.buckets (id, name, public)
values ('blog', 'blog', true)
on conflict (id) do nothing;

create policy "Lecture publique blog"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'blog');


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

-- ============================================
-- MIGRATION DURCISSEMENT — JSP Astaffort
-- À exécuter dans Supabase > SQL Editor, APRÈS supabase-migration-security-fix.sql
--
-- Corrige :
-- 1. Insertion publique des candidatures sans aucun contrôle
--    (un visiteur pouvait forcer status = 'acceptee' ou envoyer des textes géants).
-- 2. Upload public dans le bucket "candidatures" sans contrainte de chemin
--    (stockage saturable, fichiers hors dossier de candidature).
-- 3. Inscription newsletter sans contrôle de format.
-- ============================================

-- --------------------------------------------
-- CANDIDATURES : insertion publique encadrée
-- --------------------------------------------

create policy "Insertion publique des candidatures"
  on candidatures for insert
  to anon, authenticated
  with check (
    status = 'en_attente'
    and rgpd_consent = true
    and length(enfant_nom) between 1 and 100
    and length(enfant_prenom) between 1 and 100
    and length(enfant_adresse) <= 300
    and length(enfant_commune) <= 100
    and length(enfant_telephone) <= 30
    and length(enfant_email) <= 254
    and length(enfant_college) <= 150
    and length(enfant_sport) <= 100
    and length(enfant_niveau_competition) <= 100
    and length(enfant_motivation) between 1 and 5000
    and length(resp1_nom) <= 100
    and length(resp1_prenom) <= 100
    and length(resp1_adresse) <= 300
    and length(resp1_commune) <= 100
    and length(resp1_telephone) <= 30
    and length(resp1_email) <= 254
    and length(resp2_nom) <= 100
    and length(resp2_prenom) <= 100
    and length(resp2_adresse) <= 300
    and length(resp2_commune) <= 100
    and length(resp2_telephone) <= 30
    and length(resp2_email) <= 254
    and length(situation_familiale) <= 50
    -- les champs de fichiers ne peuvent référencer que des chemins de la forme
    -- <uuid>/<nom>.<ext> (pas de chemin arbitraire)
    and enfant_photo_url ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and enfant_signature ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and parents_signature ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_certificat_medical ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_autorisation_soins ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_autorisation_parentale ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_autorisation_droit_image ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_certificat_nage ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
    and doc_bulletins ~ '^([0-9a-f-]{36}/[A-Za-z_]+\.(pdf|jpg|png|webp))?$'
  );

-- --------------------------------------------
-- STORAGE : upload public limité à la forme <uuid>/<nom connu>.<ext>
-- --------------------------------------------

create policy "Upload public candidatures"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'candidatures'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/(photo|certificatMedical|autorisationSoins|autorisationParentale|autorisationDroitImage|certificatNage|bulletins|signature_enfant|signature_parents)\.(pdf|jpg|png|webp)$'
  );

-- Rappel : la limite de 10 Mo et les types MIME autorisés du bucket sont posés
-- par supabase-migration-security-fix.sql. Vérifier qu'ils sont bien actifs :
--   select id, file_size_limit, allowed_mime_types from storage.buckets;

-- --------------------------------------------
-- NEWSLETTER : format d'e-mail contrôlé en base
-- --------------------------------------------

create policy "Inscription publique newsletter"
  on newsletter_subscribers for insert
  to anon, authenticated
  with check (
    length(email) <= 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  );

-- ============================================
-- À FAIRE HORS CODE (tableau de bord Supabase)
-- ============================================
-- - Authentication > Providers > Email : désactiver "Enable email signups"
--   (les comptes admin/formateur sont créés à la main).
-- - Authentication > MFA : activer TOTP et l'exiger pour les comptes admin.
-- - Authentication > Rate limits : vérifier les limites de connexion.
-- - Settings > API : vérifier la durée de vie des JWT (ex. 3600 s).
