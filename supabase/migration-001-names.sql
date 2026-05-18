-- ============================================================
--  Migration 001 — Ajouter prénom / nom aux clients existants
--  À exécuter si vos tables clients/orders EXISTENT DÉJÀ
--  Supabase > SQL Editor > New query
-- ============================================================

-- 1. Colonnes prénom / nom sur clients
ALTER TABLE clients ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE clients ADD COLUMN IF NOT EXISTS last_name  TEXT;

-- 2. SMS flag sur orders (si pas encore fait)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS sms_sent_manually BOOLEAN NOT NULL DEFAULT false;

-- 3. Index sur nom de famille pour la recherche
CREATE INDEX IF NOT EXISTS idx_clients_last_name ON clients (last_name);
