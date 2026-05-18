-- ============================================================
--  Pressing Manager — Schéma MVP
--  À exécuter sur une BASE DE DONNÉES FRAÎCHE (sans tables existantes)
--  Supabase > SQL Editor > New query
--
--  Si vos tables clients/orders existent déjà (ancienne version),
--  utilisez plutôt : migration-001-names.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- Table : clients
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone      TEXT        NOT NULL UNIQUE,
  first_name TEXT,                           -- prénom (formaté avec majuscule initiale)
  last_name  TEXT,                           -- nom   (formaté en MAJUSCULES)
  name       TEXT,                           -- legacy : nom complet libre (ancien champ)
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clients_phone      ON clients (phone);
CREATE INDEX IF NOT EXISTS idx_clients_last_name  ON clients (last_name);

-- ------------------------------------------------------------
-- Table : orders
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id         UUID        NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  items             TEXT[]      NOT NULL DEFAULT '{}',
  note              TEXT,
  status            TEXT        NOT NULL DEFAULT 'en_cours'
                      CHECK (status IN ('en_cours', 'pret', 'recupere')),
  expected_date     DATE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ready_at          TIMESTAMPTZ,
  picked_up_at      TIMESTAMPTZ,
  sms_sent_manually BOOLEAN     NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_orders_client_id  ON orders (client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status     ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);

-- ------------------------------------------------------------
-- Row Level Security
-- Les routes API utilisent SERVICE_ROLE_KEY → RLS bypassé.
-- ------------------------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders  ENABLE ROW LEVEL SECURITY;
-- Pas de policies publiques : tout passe par les API routes serveur.

