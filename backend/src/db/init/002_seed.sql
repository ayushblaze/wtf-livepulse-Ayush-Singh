-- Idempotent seed for first-run Docker initialization.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM gyms LIMIT 1) THEN
    RETURN;
  END IF;

  CREATE TEMP TABLE seed_gyms (
    gym_rank INTEGER PRIMARY KEY,
    id UUID NOT NULL,
    name TEXT NOT NULL,
    city TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    opens_at TIME NOT NULL,
    closes_at TIME NOT NULL
  ) ON COMMIT DROP;

  INSERT INTO seed_gyms (gym_rank, id, name, city, capacity, opens_at, closes_at)
  VALUES
    (1, gen_random_uuid(), 'WTF Gyms — Lajpat Nagar', 'New Delhi', 220, '05:30', '22:30'),
    (2, gen_random_uuid(), 'WTF Gyms — Connaught Place', 'New Delhi', 180, '06:00', '22:00'),
    (3, gen_random_uuid(), 'WTF Gyms — Bandra West', 'Mumbai', 300, '05:00', '23:00'),
    (4, gen_random_uuid(), 'WTF Gyms — Powai', 'Mumbai', 250, '05:30', '22:30'),
    (5, gen_random_uuid(), 'WTF Gyms — Indiranagar', 'Bengaluru', 200, '05:30', '22:00'),
    (6, gen_random_uuid(), 'WTF Gyms — Koramangala', 'Bengaluru', 180, '06:00', '22:00'),
    (7, gen_random_uuid(), 'WTF Gyms — Banjara Hills', 'Hyderabad', 160, '06:00', '22:00'),
    (8, gen_random_uuid(), 'WTF Gyms — Sector 18 Noida', 'Noida', 140, '06:00', '21:30'),
    (9, gen_random_uuid(), 'WTF Gyms — Salt Lake', 'Kolkata', 120, '06:00', '21:00'),
    (10, gen_random_uuid(), 'WTF Gyms — Velachery', 'Chennai', 110, '06:00', '21:00');

  INSERT INTO gyms (id, name, city, address, capacity, status, opens_at, closes_at)
  SELECT id, name, city, NULL, capacity, 'active', opens_at, closes_at
  FROM seed_gyms
  ORDER BY gym_rank;

  CREATE TEMP TABLE seed_members (
    id UUID NOT NULL,
    gym_id UUID NOT NULL,
    name TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    plan_type TEXT NOT NULL,
    member_type TEXT NOT NULL,
    status TEXT NOT NULL,
    joined_at TIMESTAMPTZ NOT NULL,
    plan_expires_at TIMESTAMPTZ NOT NULL,
    last_checkin_at TIMESTAMPTZ NOT NULL,
    churn_risk BOOLEAN NOT NULL,
    member_seq INTEGER NOT NULL
  ) ON COMMIT DROP;

  WITH gym_distribution AS (
    SELECT * FROM (VALUES
      (1, 650, 0.50::numeric, 0.30::numeric, 0.20::numeric, 0.88::numeric),
      (2, 550, 0.40::numeric, 0.40::numeric, 0.20::numeric, 0.85::numeric),
      (3, 750, 0.40::numeric, 0.40::numeric, 0.20::numeric, 0.90::numeric),
      (4, 600, 0.40::numeric, 0.40::numeric, 0.20::numeric, 0.87::numeric),
      (5, 550, 0.40::numeric, 0.40::numeric, 0.20::numeric, 0.89::numeric),
      (6, 500, 0.40::numeric, 0.40::numeric, 0.20::numeric, 0.86::numeric),
      (7, 450, 0.50::numeric, 0.30::numeric, 0.20::numeric, 0.84::numeric),
      (8, 400, 0.60::numeric, 0.25::numeric, 0.15::numeric, 0.82::numeric),
      (9, 300, 0.60::numeric, 0.30::numeric, 0.10::numeric, 0.80::numeric),
      (10, 250, 0.60::numeric, 0.30::numeric, 0.10::numeric, 0.78::numeric)
    ) AS t(gym_rank, member_count, monthly_pct, quarterly_pct, annual_pct, active_pct)
  ),
  ranges AS (
    SELECT
      gym_rank,
      member_count,
      monthly_pct,
      quarterly_pct,
      annual_pct,
      active_pct,
      COALESCE(SUM(member_count) OVER (ORDER BY gym_rank ROWS BETWEEN UNBOUNDED PRECEDING AND 1 PRECEDING), 0) + 1 AS start_seq,
      SUM(member_count) OVER (ORDER BY gym_rank ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS end_seq
    FROM gym_distribution
  ),
  name_sets AS (
    SELECT ARRAY['Aarav','Ayaan','Aditya','Arjun','Dev','Ishaan','Kabir','Krish','Madhav','Neil','Rohan','Vivaan','Vihaan','Aryan','Dhruv','Aarush','Samar','Karan','Harsh','Ved'] AS first_names,
           ARRAY['Sharma','Verma','Iyer','Nair','Patel','Reddy','Gupta','Khan','Singh','Bose','Chatterjee','Mehta','Kapoor','Pillai','Joshi','Desai','Malhotra','Bhatia','Ghosh','Jain'] AS last_names
  )
  INSERT INTO seed_members (id, gym_id, name, full_name, email, phone, plan_type, member_type, status, joined_at, plan_expires_at, last_checkin_at, churn_risk, member_seq)
  SELECT
    gen_random_uuid(),
    g.id,
    ns.first_names[((gs - 1) % array_length(ns.first_names, 1)) + 1] || ' ' || ns.last_names[((gs * 7 - 1) % array_length(ns.last_names, 1)) + 1] || ' ' || gs,
    ns.first_names[((gs - 1) % array_length(ns.first_names, 1)) + 1] || ' ' || ns.last_names[((gs * 7 - 1) % array_length(ns.last_names, 1)) + 1] || ' ' || gs,
    'member' || gs || '@wtf.example',
    '9' || LPAD(gs::text, 9, '0'),
    CASE
      WHEN seq_in_gym <= FLOOR(member_count * monthly_pct) THEN 'monthly'
      WHEN seq_in_gym <= FLOOR(member_count * (monthly_pct + quarterly_pct)) THEN 'quarterly'
      ELSE 'annual'
    END,
    CASE WHEN gs % 5 = 0 THEN 'renewal' ELSE 'new' END,
    CASE
      WHEN seq_in_gym <= FLOOR(member_count * active_pct) THEN 'active'
      WHEN seq_in_gym <= FLOOR(member_count * (active_pct + 0.08)) THEN 'inactive'
      ELSE 'frozen'
    END,
    NOW() - ((gs % 180) || ' days')::interval - ((gs % 12) || ' hours')::interval,
    NOW() + (
      CASE
        WHEN seq_in_gym <= FLOOR(member_count * monthly_pct) THEN '30 days'
        WHEN seq_in_gym <= FLOOR(member_count * (monthly_pct + quarterly_pct)) THEN '90 days'
        ELSE '365 days'
      END
    )::interval,
    CASE
      WHEN gs % 19 = 0 THEN NOW() - ((50 + (gs % 10)) || ' days')::interval
      WHEN gs % 37 = 0 THEN NOW() - ((65 + (gs % 20)) || ' days')::interval
      ELSE NOW() - ((gs % 30) || ' days')::interval
    END,
    CASE WHEN gs % 19 = 0 OR gs % 37 = 0 THEN TRUE ELSE FALSE END,
    gs
  FROM generate_series(1, 5000) AS gs
  JOIN ranges r ON gs BETWEEN r.start_seq AND r.end_seq
  JOIN seed_gyms g ON g.gym_rank = r.gym_rank
  CROSS JOIN name_sets ns
  CROSS JOIN LATERAL (SELECT gs - r.start_seq + 1 AS seq_in_gym) seq;

  INSERT INTO members (id, gym_id, name, full_name, email, phone, plan_type, member_type, status, joined_at, plan_expires_at, last_checkin_at, churn_risk)
  SELECT id, gym_id, name, full_name, email, phone, plan_type, member_type, status, joined_at, plan_expires_at, last_checkin_at, churn_risk
  FROM seed_members
  ORDER BY member_seq;

  CREATE TEMP TABLE seed_member_ranked AS
  SELECT
    id,
    gym_id,
    row_number() OVER (PARTITION BY gym_id ORDER BY member_seq) AS member_rank,
    count(*) OVER (PARTITION BY gym_id) AS member_count
  FROM seed_members;

  WITH raw_checkins AS (
    SELECT gs AS row_seq,
           CASE
             WHEN gs <= 270 THEN 3
             ELSE ((gs - 271) % 9) + 1
           END AS gym_rank
    FROM generate_series(1, 269700) AS gs
  )
  INSERT INTO checkins (id, gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
  SELECT
    gen_random_uuid(),
    g.id,
    m.id,
    NOW() - ((rc.row_seq % 90) || ' days')::interval - ((rc.row_seq % 14) || ' hours')::interval + ((rc.row_seq % 59) || ' minutes')::interval,
    NOW() - ((rc.row_seq % 90) || ' days')::interval - ((rc.row_seq % 14) || ' hours')::interval + ((60 + (rc.row_seq % 30)) || ' minutes')::interval,
    45 + (rc.row_seq % 46),
    'seed'
  FROM raw_checkins rc
  JOIN seed_gyms g ON g.gym_rank = rc.gym_rank
  JOIN seed_member_ranked m ON m.gym_id = g.id AND m.member_rank = ((rc.row_seq * 17 - 1) % m.member_count) + 1;

  WITH open_plan AS (
    SELECT * FROM (VALUES
      (1, 18), (2, 16), (3, 275), (4, 24), (5, 20),
      (6, 18), (7, 15), (8, 10), (9, 9), (10, 0)
    ) AS t(gym_rank, open_count)
  )
  INSERT INTO checkins (id, gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
  SELECT
    gen_random_uuid(),
    g.id,
    m.id,
    NOW() - ((series.gs % 90) || ' minutes')::interval,
    NULL,
    NULL,
    'seed'
  FROM open_plan op
  JOIN seed_gyms g ON g.gym_rank = op.gym_rank
  JOIN generate_series(1, op.open_count) AS series(gs) ON TRUE
  JOIN seed_member_ranked m ON m.gym_id = g.id AND m.member_rank = ((series.gs * 11 - 1) % m.member_count) + 1;

  INSERT INTO payments (id, gym_id, member_id, amount, plan_type, payment_type, paid_at, source)
  SELECT
    gen_random_uuid(),
    m.gym_id,
    m.id,
    CASE m.plan_type
      WHEN 'monthly' THEN 1499
      WHEN 'quarterly' THEN 3999
      ELSE 11999
    END,
    m.plan_type,
    CASE WHEN m.member_type = 'renewal' THEN 'renewal' ELSE 'new' END,
    m.joined_at + ((m.member_seq % 5) || ' minutes')::interval,
    'seed'
  FROM seed_members m;

  INSERT INTO payments (id, gym_id, member_id, amount, plan_type, payment_type, paid_at, source)
  SELECT
    gen_random_uuid(),
    m.gym_id,
    m.id,
    CASE m.plan_type
      WHEN 'monthly' THEN 1499
      WHEN 'quarterly' THEN 3999
      ELSE 11999
    END,
    m.plan_type,
    'renewal',
    m.joined_at + (
      CASE m.plan_type
        WHEN 'monthly' THEN '30 days'
        WHEN 'quarterly' THEN '90 days'
        ELSE '365 days'
      END
    )::interval,
    'seed'
  FROM seed_members m
  WHERE m.member_type = 'renewal';

  INSERT INTO anomalies (id, gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at)
  SELECT gen_random_uuid(), g.id, 'zero_checkins', 'warning', 'WTF Gyms — Velachery has zero check-ins', 'No check-ins are currently recorded for WTF Gyms — Velachery.', 'open', NOW(), NULL
  FROM seed_gyms g WHERE g.name = 'WTF Gyms — Velachery'
  ON CONFLICT DO NOTHING;

  INSERT INTO anomalies (id, gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at)
  SELECT gen_random_uuid(), g.id, 'capacity_breach', 'critical', 'WTF Gyms — Bandra West is over 90% capacity', 'WTF Gyms — Bandra West is sustaining occupancy above the 90% threshold.', 'open', NOW(), NULL
  FROM seed_gyms g WHERE g.name = 'WTF Gyms — Bandra West'
  ON CONFLICT DO NOTHING;

  INSERT INTO anomalies (id, gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at)
  SELECT gen_random_uuid(), g.id, 'revenue_drop', 'warning', 'Salt Lake revenue dropped sharply', 'Salt Lake payment volumes were reduced to simulate revenue pressure.', 'open', NOW(), NULL
  FROM seed_gyms g WHERE g.name = 'WTF Gyms — Salt Lake'
  ON CONFLICT DO NOTHING;

  REFRESH MATERIALIZED VIEW gym_hourly_stats;
END $$;
