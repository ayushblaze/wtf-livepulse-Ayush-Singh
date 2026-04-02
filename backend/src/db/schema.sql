CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS gyms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  address TEXT,
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'maintenance')),
  opens_at TIME NOT NULL,
  closes_at TIME NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES gyms(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  full_name TEXT,
  email TEXT UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  plan_type TEXT NOT NULL DEFAULT 'monthly' CHECK (plan_type IN ('monthly', 'quarterly', 'annual')),
  member_type TEXT NOT NULL DEFAULT 'new' CHECK (member_type IN ('new', 'renewal')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'frozen')),
  joined_at TIMESTAMPTZ NOT NULL,
  plan_expires_at TIMESTAMPTZ NOT NULL,
  last_checkin_at TIMESTAMPTZ,
  churn_risk BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  checked_in_at TIMESTAMPTZ NOT NULL,
  checked_out_at TIMESTAMPTZ,
  session_minutes INTEGER,
  source TEXT NOT NULL DEFAULT 'seed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  plan_type TEXT NOT NULL DEFAULT 'monthly' CHECK (plan_type IN ('monthly', 'quarterly', 'annual')),
  payment_type TEXT NOT NULL DEFAULT 'new' CHECK (payment_type IN ('new', 'renewal')),
  paid_at TIMESTAMPTZ NOT NULL,
  source TEXT NOT NULL DEFAULT 'seed',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anomalies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gym_id UUID NOT NULL REFERENCES gyms(id) ON DELETE CASCADE,
  anomaly_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('warning', 'critical')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  detected_at TIMESTAMPTZ NOT NULL,
  resolved_at TIMESTAMPTZ,
  dismissed_at TIMESTAMPTZ,
  dismissed_by TEXT,
  type TEXT GENERATED ALWAYS AS (anomaly_type) STORED,
  message TEXT GENERATED ALWAYS AS (description) STORED,
  resolved BOOLEAN GENERATED ALWAYS AS (status = 'resolved') STORED,
  dismissed BOOLEAN GENERATED ALWAYS AS (status = 'dismissed') STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_checkins_gym_checked_in_at ON checkins (gym_id, checked_in_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_member_checked_in_at ON checkins (member_id, checked_in_at DESC);
CREATE INDEX IF NOT EXISTS idx_checkins_brin_checked_in_at ON checkins USING BRIN (checked_in_at);
CREATE INDEX IF NOT EXISTS idx_checkins_open_sessions ON checkins (gym_id, id) WHERE checked_out_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_payments_gym_paid_at ON payments (gym_id, paid_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments (paid_at DESC);
CREATE INDEX IF NOT EXISTS idx_members_churn_risk ON members (last_checkin_at DESC) WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_members_gym_id ON members (gym_id);
CREATE INDEX IF NOT EXISTS idx_anomalies_open ON anomalies (gym_id, detected_at DESC) WHERE status = 'open' AND dismissed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_anomalies_type_severity ON anomalies (anomaly_type, severity, detected_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_anomalies_unique_gym_type ON anomalies (gym_id, anomaly_type);

CREATE MATERIALIZED VIEW IF NOT EXISTS gym_hourly_stats AS
WITH checkin_hours AS (
  SELECT
    gym_id,
    date_trunc('hour', checked_in_at) AS hour_bucket,
    EXTRACT(DOW FROM checked_in_at)::INTEGER AS day_of_week,
    EXTRACT(HOUR FROM checked_in_at)::INTEGER AS hour_of_day,
    COUNT(*) AS checkins,
    COUNT(*) FILTER (WHERE checked_out_at IS NULL) AS open_sessions
  FROM checkins
  GROUP BY gym_id, date_trunc('hour', checked_in_at), EXTRACT(DOW FROM checked_in_at), EXTRACT(HOUR FROM checked_in_at)
),
payment_hours AS (
  SELECT
    gym_id,
    date_trunc('hour', paid_at) AS hour_bucket,
    SUM(amount) AS revenue
  FROM payments
  GROUP BY gym_id, date_trunc('hour', paid_at)
)
SELECT
  COALESCE(c.gym_id, p.gym_id) AS gym_id,
  COALESCE(c.hour_bucket, p.hour_bucket) AS hour_bucket,
  COALESCE(c.day_of_week, EXTRACT(DOW FROM p.hour_bucket)::INTEGER) AS day_of_week,
  COALESCE(c.hour_of_day, EXTRACT(HOUR FROM p.hour_bucket)::INTEGER) AS hour_of_day,
  COALESCE(c.checkins, 0) AS checkins,
  COALESCE(c.open_sessions, 0) AS open_sessions,
  COALESCE(p.revenue, 0) AS revenue
FROM checkin_hours c
FULL OUTER JOIN payment_hours p
  ON p.gym_id = c.gym_id AND p.hour_bucket = c.hour_bucket;

CREATE UNIQUE INDEX IF NOT EXISTS idx_gym_hourly_stats_unique ON gym_hourly_stats (gym_id, hour_bucket);
