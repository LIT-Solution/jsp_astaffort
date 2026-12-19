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
drop policy if exists "Insertion publique des candidatures" on candidatures;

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
drop policy if exists "Upload public candidatures" on storage.objects;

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
drop policy if exists "Inscription publique newsletter" on newsletter_subscribers;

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
