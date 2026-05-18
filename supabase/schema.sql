-- ============================================================
--  Pressing Manager — Schéma Supabase
--  À exécuter dans : Supabase > SQL Editor > New query
-- ============================================================

-- Extension UUID (déjà activée sur Supabase, mais sans risque)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- Table : clients
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  phone       TEXT        NOT NULL UNIQUE,
  name        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_clients_phone ON clients (phone);

-- ------------------------------------------------------------
-- Table : orders
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id     UUID        NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  items         TEXT[]      NOT NULL DEFAULT '{}',
  note          TEXT,
  status        TEXT        NOT NULL DEFAULT 'en_cours'
                  CHECK (status IN ('en_cours', 'pret', 'recupere')),
  expected_date DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ready_at      TIMESTAMPTZ,
  picked_up_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_orders_client_id  ON orders (client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at  ON orders (created_at DESC);

-- ------------------------------------------------------------
-- Row Level Security
-- Les routes API utilisent la SERVICE_ROLE_KEY (RLS bypassé).
-- Ces policies protègent les accès directs anon/authenticated.
-- ------------------------------------------------------------
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders  ENABLE ROW LEVEL SECURITY;

-- Aucun accès public (tout passe par les API routes server-side)
-- Si vous ajoutez une auth Supabase plus tard, adaptez ces policies.
