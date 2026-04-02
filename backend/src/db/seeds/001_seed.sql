-- Idempotent seed for first-run Docker initialization.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM gyms LIMIT 1) THEN
    RETURN;
  END IF;

  INSERT INTO gyms (id, name, city, capacity, status, opens_at, closes_at)
  VALUES
    (1, 'WTF Gyms — Lajpat Nagar', 'New Delhi', 220, 'active', '05:30', '22:30'),
    (2, 'WTF Gyms — Connaught Place', 'New Delhi', 180, 'active', '06:00', '22:00'),
    (3, 'WTF Gyms — Bandra West', 'Mumbai', 300, 'active', '05:00', '23:00'),
    (4, 'WTF Gyms — Powai', 'Mumbai', 250, 'active', '05:30', '22:30'),
    (5, 'WTF Gyms — Indiranagar', 'Bengaluru', 200, 'active', '05:30', '22:00'),
    (6, 'WTF Gyms — Koramangala', 'Bengaluru', 180, 'active', '06:00', '22:00'),
    (7, 'WTF Gyms — Banjara Hills', 'Hyderabad', 160, 'active', '06:00', '22:00'),
    (8, 'WTF Gyms — Sector 18 Noida', 'Noida', 140, 'active', '06:00', '21:30'),
    (9, 'WTF Gyms — Salt Lake', 'Kolkata', 120, 'active', '06:00', '21:00'),
    (10, 'WTF Gyms — Velachery', 'Chennai', 110, 'active', '06:00', '21:00');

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
    ) AS t(gym_id, member_count, monthly_pct, quarterly_pct, annual_pct, active_pct)
  ),
  expanded AS (
    SELECT
      gd.gym_id,
      gs AS seq_in_gym,
      gd.member_count,
      gd.monthly_pct,
      gd.quarterly_pct,
      gd.annual_pct,
      gd.active_pct,
      ROW_NUMBER() OVER (ORDER BY gd.gym_id, gs) AS member_seq
    FROM gym_distribution gd
    JOIN generate_series(1, gd.member_count) gs ON TRUE
  )
  INSERT INTO members (
    id,
    gym_id,
    name,
    full_name,
    email,
    phone,
    plan_type,
    member_type,
    status,
    joined_at,
    plan_expires_at,
    last_checkin_at,
    churn_risk
  )
  SELECT
    member_seq,
    gym_id,
    'Member ' || member_seq,
    'Member ' || member_seq,
    'member' || member_seq || '@wtf.example',
    '9' || LPAD(member_seq::text, 9, '0'),
    CASE
      WHEN seq_in_gym <= FLOOR(member_count * monthly_pct) THEN 'monthly'
      WHEN seq_in_gym <= FLOOR(member_count * (monthly_pct + quarterly_pct)) THEN 'quarterly'
      ELSE 'annual'
    END AS plan_type,
    CASE WHEN member_seq % 5 = 0 THEN 'renewal' ELSE 'new' END AS member_type,
    CASE
      WHEN seq_in_gym <= FLOOR(member_count * active_pct) THEN 'active'
      WHEN seq_in_gym <= FLOOR(member_count * (active_pct + 0.08)) THEN 'inactive'
      ELSE 'frozen'
    END AS status,
    NOW() - ((member_seq % 180) || ' days')::interval - ((member_seq % 12) || ' hours')::interval AS joined_at,
    NOW() + (
      CASE
        WHEN seq_in_gym <= FLOOR(member_count * monthly_pct) THEN '30 days'
        WHEN seq_in_gym <= FLOOR(member_count * (monthly_pct + quarterly_pct)) THEN '90 days'
        ELSE '365 days'
      END
    )::interval AS plan_expires_at,
    CASE
      WHEN member_seq % 19 = 0 THEN NOW() - ((50 + (member_seq % 10)) || ' days')::interval
      WHEN member_seq % 37 = 0 THEN NOW() - ((65 + (member_seq % 20)) || ' days')::interval
      ELSE NOW() - ((member_seq % 30) || ' days')::interval
    END AS last_checkin_at,
    CASE WHEN member_seq % 19 = 0 OR member_seq % 37 = 0 THEN TRUE ELSE FALSE END AS churn_risk
  FROM expanded;

  WITH member_ranges AS (
    SELECT gym_id, MIN(id) AS min_member_id, MAX(id) AS max_member_id
    FROM members
    GROUP BY gym_id
  ),
  raw_checkins AS (
    SELECT gs, ((gs - 1) % 10) + 1 AS gym_id
    FROM generate_series(1, 269700) gs
  )
  INSERT INTO checkins (gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
  SELECT
    rc.gym_id,
    mr.min_member_id + ((rc.gs * 17) % (mr.max_member_id - mr.min_member_id + 1)),
    NOW() - ((rc.gs % 90) || ' days')::interval - ((rc.gs % 14) || ' hours')::interval + ((rc.gs % 59) || ' minutes')::interval,
    NOW() - ((rc.gs % 90) || ' days')::interval - ((rc.gs % 14) || ' hours')::interval + ((60 + (rc.gs % 30)) || ' minutes')::interval,
    45 + (rc.gs % 46),
    'seed'
  FROM raw_checkins rc
  JOIN member_ranges mr ON mr.gym_id = rc.gym_id;

  WITH open_plan AS (
    SELECT * FROM (VALUES
      (1, 18), (2, 16), (3, 275), (4, 24), (5, 20),
      (6, 18), (7, 15), (8, 10), (9, 9), (10, 0)
    ) AS t(gym_id, open_count)
  ),
  member_ranges AS (
    SELECT gym_id, MIN(id) AS min_member_id, MAX(id) AS max_member_id
    FROM members
    GROUP BY gym_id
  )
  INSERT INTO checkins (gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
  SELECT
    op.gym_id,
    mr.min_member_id + ((gs * 11) % (mr.max_member_id - mr.min_member_id + 1)),
    NOW() - ((gs % 90) || ' minutes')::interval,
    NULL,
    NULL,
    'seed'
  FROM open_plan op
  JOIN member_ranges mr ON mr.gym_id = op.gym_id
  JOIN generate_series(1, op.open_count) gs ON TRUE;

  INSERT INTO payments (gym_id, member_id, amount, plan_type, payment_type, paid_at, source)
  SELECT
    m.gym_id,
    m.id,
    CASE m.plan_type
      WHEN 'monthly' THEN 1499
      WHEN 'quarterly' THEN 3999
      ELSE 11999
    END AS amount,
    m.plan_type,
    CASE WHEN m.member_type = 'renewal' THEN 'renewal' ELSE 'new' END AS payment_type,
    m.joined_at + ((m.id % 5) || ' minutes')::interval,
    'seed'
  FROM members m;

  INSERT INTO payments (gym_id, member_id, amount, plan_type, payment_type, paid_at, source)
  SELECT
    m.gym_id,
    m.id,
    CASE m.plan_type
      WHEN 'monthly' THEN 1499
      WHEN 'quarterly' THEN 3999
      ELSE 11999
    END AS amount,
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
  FROM members m
  WHERE m.member_type = 'renewal';

  INSERT INTO anomalies (gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at)
  VALUES
    (10, 'zero_checkins', 'warning', 'WTF Gyms — Velachery has zero check-ins', 'No check-ins are currently recorded for WTF Gyms — Velachery.', 'open', NOW(), NULL),
    (3, 'capacity_breach', 'critical', 'WTF Gyms — Bandra West is over 90% capacity', 'WTF Gyms — Bandra West is sustaining occupancy above the 90% threshold.', 'open', NOW(), NULL),
    (9, 'revenue_drop', 'warning', 'Salt Lake revenue dropped sharply', 'Salt Lake payment volumes were reduced to simulate revenue pressure.', 'open', NOW(), NULL)
  ON CONFLICT DO NOTHING;

  REFRESH MATERIALIZED VIEW gym_hourly_stats;
END $$;
