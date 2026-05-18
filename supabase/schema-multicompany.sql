-- ============================================================
--  Pressing Manager — Schéma MULTI-COMPANY (futur)
--  À utiliser quand l'auth Supabase sera implémentée.
--  NE PAS exécuter sur une DB qui a déjà le schéma MVP.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------
-- Table : companies  (pressing, cordonnerie, lavage…)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS companies (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         TEXT        NOT NULL,
  slug         TEXT        NOT NULL UNIQUE,
  plan         TEXT        NOT NULL DEFAULT 'free'
                 CHECK (plan IN ('free', 'pro', 'enterprise')),
  service_type TEXT        NOT NULL DEFAULT 'pressing'
                 CHECK (service_type IN ('pressing', 'cordonnerie', 'lavage', 'autre')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ------------------------------------------------------------
-- Table : company_users  (gérants / staff)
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
-- Table : clients  (avec company_id)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
  phone      TEXT        NOT NULL,
  first_name TEXT,
  last_name  TEXT,
  name       TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (company_id, phone)
);
CREATE INDEX IF NOT EXISTS idx_clients_company_id ON clients (company_id);
CREATE INDEX IF NOT EXISTS idx_clients_phone      ON clients (phone);
CREATE INDEX IF NOT EXISTS idx_clients_last_name  ON clients (last_name);

-- ------------------------------------------------------------
-- Table : orders  (avec company_id)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_id        UUID        NOT NULL REFERENCES companies (id) ON DELETE CASCADE,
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
CREATE INDEX IF NOT EXISTS idx_orders_company_id  ON orders (company_id);
CREATE INDEX IF NOT EXISTS idx_orders_client_id   ON orders (client_id);
CREATE INDEX IF NOT EXISTS idx_orders_status      ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at  ON orders (created_at DESC);

-- RLS
ALTER TABLE companies     ENABLE ROW LEVEL SECURITY;
ALTER TABLE company_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients       ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders        ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION my_company_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT company_id FROM company_users WHERE user_id = auth.uid() LIMIT 1;
$$;

CREATE POLICY "company_users : own" ON company_users FOR ALL USING (company_id = my_company_id());
CREATE POLICY "clients : own"       ON clients       FOR ALL USING (company_id = my_company_id());
CREATE POLICY "orders : own"        ON orders        FOR ALL USING (company_id = my_company_id());
CREATE POLICY "companies : own"     ON companies     FOR SELECT USING (id = my_company_id());
