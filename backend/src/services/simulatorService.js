import { withTransaction } from '../db/pool.js';
import { normalizeSpeed, shouldCheckout } from './simulatorRules.js';

const TICK_INTERVAL_MS = 2000;

function toCapacityPct(currentOccupancy, capacity) {
  if (!capacity) {
    return 0;
  }

  return Number(((currentOccupancy / capacity) * 100).toFixed(2));
}

async function getGymLiveContext(client, gymId) {
  const { rows } = await client.query(
    `SELECT
       (SELECT COUNT(*) FROM checkins WHERE gym_id = $1 AND checked_out_at IS NULL) AS current_occupancy,
       (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE gym_id = $1 AND paid_at >= date_trunc('day', NOW())) AS today_total`,
    [gymId]
  );

  return {
    currentOccupancy: Number(rows[0]?.current_occupancy || 0),
    todayTotal: Number(rows[0]?.today_total || 0)
  };
}

async function emitCheckoutForOpenSession(client, gymId, gymName, capacity, memberName, broadcast) {
  const { rows } = await client.query(
    `SELECT id, gym_id, member_id, checked_in_at
     FROM checkins
     WHERE gym_id = $1 AND source = 'simulator' AND checked_out_at IS NULL
     ORDER BY checked_in_at ASC
     LIMIT 1`,
    [gymId]
  );

  const openSession = rows[0];
  if (!openSession || !shouldCheckout(rows.length)) {
    return null;
  }

  const checkedOutAt = new Date();
  const { rows: updatedRows } = await client.query(
    `UPDATE checkins
     SET checked_out_at = $2,
         session_minutes = GREATEST(1, CEIL(EXTRACT(EPOCH FROM ($2 - checked_in_at)) / 60.0)::int)
     WHERE id = $1
     RETURNING *`,
    [openSession.id, checkedOutAt]
  );

  const updated = updatedRows[0];
  if (updated) {
    const liveContext = await getGymLiveContext(client, gymId);
    broadcast('CHECKOUT_EVENT', {
      gym_id: gymId,
      gym_name: gymName,
      member_name: memberName,
      timestamp: checkedOutAt.toISOString(),
      current_occupancy: liveContext.currentOccupancy,
      capacity_pct: toCapacityPct(liveContext.currentOccupancy, capacity)
    });
  }

  return updated;
}

async function generatePulseOnce(client, broadcast) {
  const { rows: gyms } = await client.query(`
    SELECT id, name, capacity
    FROM gyms
    WHERE name <> 'WTF Gyms — Velachery'
    ORDER BY CASE WHEN name = 'WTF Gyms — Bandra West' THEN RANDOM() * 0.35 ELSE RANDOM() END
    LIMIT 1
  `);

  const gym = gyms[0];
  if (!gym) {
    return null;
  }

  const { rows: memberRows } = await client.query(
    `SELECT id, name FROM members WHERE gym_id = $1 ORDER BY RANDOM() LIMIT 1`,
    [gym.id]
  );

  const member = memberRows[0];
  if (!member) {
    return null;
  }

  const checkedInAt = new Date();
  const amount = Number((599 + Math.random() * 900).toFixed(2));

  const checkin = await client.query(
    `INSERT INTO checkins (gym_id, member_id, checked_in_at, checked_out_at, session_minutes, source)
     VALUES ($1, $2, $3, NULL, NULL, $4)
     RETURNING *`,
    [gym.id, member.id, checkedInAt, 'simulator']
  );

  const payment = await client.query(
    `INSERT INTO payments (gym_id, member_id, amount, paid_at, payment_type, source)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [gym.id, member.id, amount, checkedInAt, Math.random() > 0.45 ? 'renewal' : 'new', 'simulator']
  );

  let checkout = null;
  if (Math.random() > 0.35) {
    checkout = await emitCheckoutForOpenSession(client, gym.id, gym.name, gym.capacity, member.name, broadcast);
  }

  const liveContext = await getGymLiveContext(client, gym.id);

  broadcast('CHECKIN_EVENT', {
    gym_id: gym.id,
    gym_name: gym.name,
    member_name: member.name,
    timestamp: checkedInAt.toISOString(),
    current_occupancy: liveContext.currentOccupancy,
    capacity_pct: toCapacityPct(liveContext.currentOccupancy, gym.capacity)
  });

  broadcast('PAYMENT_EVENT', {
    gym_id: gym.id,
    gym_name: gym.name,
    member_name: member.name,
    timestamp: checkedInAt.toISOString(),
    amount,
    plan_type: payment.rows[0].plan_type,
    today_total: liveContext.todayTotal
  });

  return { checkin: checkin.rows[0], payment: payment.rows[0], checkout };
}

export function createSimulator(broadcast) {
  let timer = null;
  let isRunning = false;
  let speedMultiplier = 1;

  async function tick() {
    await withTransaction(async (client) => {
      const batches = speedMultiplier;
      for (let index = 0; index < batches; index += 1) {
        await generatePulseOnce(client, broadcast);
      }
    });
  }

  function start() {
    if (timer) {
      return status();
    }

    isRunning = true;
    timer = setInterval(() => {
      tick().catch((error) => {
        console.error('Simulator tick failed', error);
      });
    }, TICK_INTERVAL_MS);

    return status();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }

    isRunning = false;
    return status();
  }

  function setSpeed(nextSpeed) {
    speedMultiplier = normalizeSpeed(nextSpeed);
    broadcast('SIMULATOR_SPEED_CHANGED', { speedMultiplier, tickIntervalMs: TICK_INTERVAL_MS });
    return status();
  }

  async function reset() {
    stop();

    await withTransaction(async (client) => {
      await client.query(`DELETE FROM payments WHERE source = 'simulator'`);
      await client.query(`DELETE FROM checkins WHERE source = 'simulator'`);
      await client.query(`UPDATE anomalies SET status = 'resolved', resolved_at = NOW() WHERE status = 'open'`);
    });

    return start();
  }

  function status() {
    return { running: isRunning, speedMultiplier, tickIntervalMs: TICK_INTERVAL_MS };
  }

  return {
    start,
    stop,
    reset,
    setSpeed,
    status
  };
}