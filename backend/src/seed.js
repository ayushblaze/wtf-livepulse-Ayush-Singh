export async function seedDatabase(client, anchorIso) {
  const anchor = new Date(anchorIso);

  await client.query(`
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
      (10, 'WTF Gyms — Velachery', 'Chennai', 110, 'active', '06:00', '21:00')
    ON CONFLICT (id) DO UPDATE
    SET name = EXCLUDED.name,
        city = EXCLUDED.city,
        capacity = EXCLUDED.capacity,
        opens_at = EXCLUDED.opens_at,
        closes_at = EXCLUDED.closes_at
  `);

  await client.query(`
    WITH name_sets AS (
      SELECT ARRAY['Aarav','Ayaan','Aditya','Arjun','Dev','Ishaan','Kabir','Krish','Madhav','Neil','Rohan','Vivaan','Vihaan','Aryan','Dhruv','Aarush','Samar','Karan','Harsh','Ved'] AS first_names,
             ARRAY['Sharma','Verma','Iyer','Nair','Patel','Reddy','Gupta','Khan','Singh','Bose','Chatterjee','Mehta','Kapoor','Pillai','Joshi','Desai','Malhotra','Bhatia','Ghosh','Jain'] AS last_names
    ),
    member_base AS (
      SELECT
        gs AS member_seq,
        ((gs - 1) % 10) + 1 AS gym_id,
        ns.first_names[((gs - 1) % array_length(ns.first_names, 1)) + 1] || ' ' || ns.last_names[((gs * 7 - 1) % array_length(ns.last_names, 1)) + 1] || ' ' || gs AS full_name,
        'member' || gs || '@wtf.example' AS email,
        '9' || LPAD(gs::text, 9, '0') AS phone,
        $1::timestamptz - ((gs % 720) || ' hours')::interval AS joined_at,
        CASE WHEN gs % 3 = 0 THEN 'annual' WHEN gs % 3 = 1 THEN 'monthly' ELSE 'quarterly' END AS plan_type,
        CASE WHEN gs % 5 = 0 THEN 'renewal' ELSE 'new' END AS member_type,
        CASE WHEN gs % 11 = 0 THEN TRUE ELSE FALSE END AS churn_risk,
        CASE WHEN gs % 11 = 0 THEN $1::timestamptz - ((45 + (gs % 10)) || ' days')::interval ELSE $1::timestamptz - ((gs % 18) || ' hours')::interval END AS last_checkin_at
      FROM generate_series(1, 5000) AS gs
      CROSS JOIN name_sets ns
    )
    INSERT INTO members (id, gym_id, name, full_name, email, phone, plan_type, member_type, joined_at, plan_expires_at, last_checkin_at, churn_risk, status)
    SELECT member_seq, gym_id, full_name, full_name, email, phone, plan_type, member_type, joined_at,
      joined_at + (CASE WHEN plan_type = 'monthly' THEN '30 days' WHEN plan_type = 'quarterly' THEN '90 days' ELSE '365 days' END)::interval,
      last_checkin_at, churn_risk, 'active'
    FROM member_base
    ON CONFLICT (id) DO UPDATE
    SET gym_id = EXCLUDED.gym_id,
        name = EXCLUDED.name,
        full_name = EXCLUDED.full_name,
        email = EXCLUDED.email,
        phone = EXCLUDED.phone,
        plan_type = EXCLUDED.plan_type,
        member_type = EXCLUDED.member_type,
        joined_at = EXCLUDED.joined_at,
        plan_expires_at = EXCLUDED.plan_expires_at,
        last_checkin_at = EXCLUDED.last_checkin_at,
        churn_risk = EXCLUDED.churn_risk,
        status = EXCLUDED.status
  `, [anchor]);

  await client.query(`
    WITH checkin_rows AS (
      SELECT
        gs AS row_seq,
        CASE
          WHEN gs <= 270 THEN 3
          ELSE ((gs - 271) % 9) + 1
        END AS gym_id,
        ((gs - 1) % 5000) + 1 AS member_id,
        $1::timestamptz - ((gs % 21) || ' days')::interval - ((gs % 10) || ' hours')::interval + ((gs % 55) || ' minutes')::interval AS checked_in_at,
        CASE
          WHEN gs <= 270 THEN NULL
          ELSE $1::timestamptz - ((gs % 21) || ' days')::interval - ((gs % 10) || ' hours')::interval + ((gs % 55 + 72) || ' minutes')::interval
        END AS checked_out_at,
        CASE WHEN gs <= 270 THEN NULL ELSE 60 + (gs % 30) END AS session_minutes,
        'seed' AS source
      FROM generate_series(1, 270000) AS gs
    )
    INSERT INTO checkins (id, gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
    SELECT row_seq, gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source
    FROM checkin_rows
    ON CONFLICT (id) DO UPDATE
    SET gym_id = EXCLUDED.gym_id,
        member_id = EXCLUDED.member_id,
        checked_in_at = EXCLUDED.checked_in_at,
        checked_out_at = EXCLUDED.checked_out_at,
        session_minutes = EXCLUDED.session_minutes,
        source = EXCLUDED.source
  `, [anchor]);

  await client.query(`
    WITH payment_rows AS (
      SELECT
        gs AS payment_seq,
        CASE
          WHEN gs % 9 = 0 THEN 9
          ELSE ((gs - 1) % 9) + 1
        END AS gym_id,
        ((gs - 1) % 5000) + 1 AS member_id,
        CASE
          WHEN CASE WHEN gs % 9 = 0 THEN 9 ELSE ((gs - 1) % 9) + 1 END = 9 THEN round((200 + (gs % 90))::numeric, 2)
          WHEN CASE WHEN gs % 9 = 0 THEN 9 ELSE ((gs - 1) % 9) + 1 END = 3 THEN round((850 + (gs % 220))::numeric, 2)
          ELSE round((599 + (gs % 700))::numeric, 2)
        END AS amount,
        $1::timestamptz - ((gs % 30) || ' days')::interval - ((gs % 12) || ' hours')::interval AS paid_at,
        CASE WHEN gs % 3 = 0 THEN 'annual' WHEN gs % 3 = 1 THEN 'monthly' ELSE 'quarterly' END AS plan_type,
        CASE WHEN gs % 8 = 0 THEN 'renewal' ELSE 'new' END AS payment_type
      FROM generate_series(1, 90000) AS gs
    )
    INSERT INTO payments (id, gym_id, member_id, amount, plan_type, paid_at, payment_type, source)
    SELECT payment_seq, gym_id, member_id, amount, plan_type, paid_at, payment_type, 'seed'
    FROM payment_rows
    ON CONFLICT (id) DO UPDATE
    SET gym_id = EXCLUDED.gym_id,
        member_id = EXCLUDED.member_id,
        amount = EXCLUDED.amount,
        plan_type = EXCLUDED.plan_type,
        paid_at = EXCLUDED.paid_at,
      payment_type = EXCLUDED.payment_type,
      source = EXCLUDED.source
  `, [anchor]);

  await client.query(`
    INSERT INTO anomalies (gym_id, anomaly_type, severity, title, description, status, detected_at, dismissed_at)
    VALUES
      (10, 'zero_checkins', 'warning', 'Velachery has zero check-ins', 'No check-ins were recorded for Velachery during the seed window.', 'open', $1::timestamptz, NULL),
      (3, 'capacity_breach', 'critical', 'Bandra West is at 90%+ capacity', 'Bandra West is intentionally seeded at sustained high occupancy.', 'open', $1::timestamptz, NULL),
      (9, 'revenue_drop', 'warning', 'Salt Lake revenue dropped sharply', 'Salt Lake payment volumes were reduced to simulate revenue pressure.', 'open', $1::timestamptz, NULL)
    ON CONFLICT DO NOTHING
  `, [anchor]);
}