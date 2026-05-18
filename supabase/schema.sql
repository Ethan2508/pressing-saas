-- ============================================================
--  Pressing Manager — Schéma Supabase (multi-company)
--  À exécuter dans : Supabase > SQL Editor > New query
-- ============================================================

-- Extension UUID (déjà activée sur Supabase, mais sans risque)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- Table : companies  (un pressing = une company)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT        NOT NULL,
  slug         TEXT        NOT NULL UNIQUE,          -- ex: "pressing-martin"
  plan         TEXT        NOT NULL DEFAULT 'free'
                 CHECK (plan IN ('free', 'pro', 'enterprise')),
  service_type TEXT        NOT NULL DEFAULT 'pressing'
                 CHECK (service_type IN ('pressing', 'cordonnerie', 'lavage', 'autre')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Table : users  (employés/gérants rattachés à une company)
-- Lié à auth.users de Supabase (Auth)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS company_users (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id  UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  user_id     UUID        NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  role        TEXT        NOT NULL DEFAULT 'staff'
                CHECK (role IN ('owner', 'staff')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_company_users_user_id    ON company_users (user_id);
CREATE INDEX IF NOT EXISTS idx_company_users_company_id ON company_users (company_id);

-- ------------------------------------------------------------
-- Table : clients
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id  UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  phone       TEXT        NOT NULL,
  name        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, phone)            -- même téléphone peut exister dans 2 pressings différents
);

CREATE INDEX IF NOT EXISTS idx_clients_company_id ON clients (company_id);
CREATE INDEX IF NOT EXISTS idx_clients_phone      ON clients (phone);

-- ------------------------------------------------------------
-- Table : orders
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id    UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  client_id     UUID        NOT NULL REFERENCES clients (id) ON DELETE CASCADE,
  items         TEXT[]      NOT NULL DEFAULT '{}',
  note          TEXT,
  status        TEXT        NOT NULL DEFAULT 'en_cours'
                  CHECK (status IN ('en_cours', 'pret', 'recupere')),
  expected_date DATE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ready_at      TIMESTAMPTZ,
  picked_up_at  TIMESTAMPTZ,
  sms_sent_manually BOOLEAN NOT NULL DEFAULT false  -- si SMS "prêt" déjà envoyé à la main
);

CREATE INDEX IF NOT EXISTS idx_orders_company_id  ON orders (company_id);
CREATE INDEX IF NOT EXISTS idx_orders_client_id   ON orders (client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at  ON orders (created_at DESC);

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
ALTER TABLE companies     ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients       ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders        ENABLE ROW LEVEL SECURITY;

-- Helper : renvoie le company_id de l'utilisateur connecté
CREATE OR REPLACE FUNCTION my_company_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT company_id FROM company_users WHERE user_id = auth.uid() LIMIT 1;
$$;

-- Policies : chaque user ne voit que les données de son pressing
CREATE POLICY "company_users : own company" ON company_users
  FOR ALL USING (company_id = my_company_id());

CREATE POLICY "clients : own company" ON clients
  FOR ALL USING (company_id = my_company_id());

CREATE POLICY "orders : own company" ON orders
  FOR ALL USING (company_id = my_company_id());

-- companies : visible si on en fait partie
CREATE POLICY "companies : own" ON companies
  FOR SELECT USING (id = my_company_id());
