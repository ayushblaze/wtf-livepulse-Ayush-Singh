import { useEffect, useRef } from 'react';

function describeEvent(event) {
  const payload = event.payload || {};

  if (event.type === 'PAYMENT_EVENT') {
    const amount = Number(payload.amount || 0).toLocaleString('en-IN');
    return `${payload.member_name || 'Member'} at ${payload.gym_name || 'Gym'} paid INR ${amount}`;
  }

  if (event.type === 'CHECKIN_EVENT' || event.type === 'CHECKOUT_EVENT') {
    return `${payload.member_name || 'Member'} ${event.type === 'CHECKIN_EVENT' ? 'checked in' : 'checked out'} at ${payload.gym_name || 'Gym'}`;
  }

  if (event.type === 'ANOMALY_DETECTED') {
    return `${payload.gym_name || 'Gym'} ${payload.anomaly_type || 'anomaly'} (${payload.severity || 'warning'})`;
  }

  if (event.type === 'ANOMALY_RESOLVED') {
    return `Anomaly resolved for gym ${payload.gym_id || ''}`.trim();
  }

  return 'Realtime event';
}

export function ActivityFeed({ events }) {
  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, [events]);

  return (
    <section className="card panel">
      <div className="card-header">
        <div>
          <h3>Live Feed</h3>
          <p>WebSocket events</p>
        </div>
      </div>
      <div ref={feedRef} className="stack feed feed-scroll">
        {events.slice(0, 12).map((event, index) => (
          <div key={`${event.timestamp}-${index}`} className="feed-item">
            <strong>{event.type}</strong>
            <small>{describeEvent(event)}</small>
            <span>{new Date(event.timestamp).toLocaleTimeString()}</span>
          </div>
        ))}
      </div>
    </section>
  );
}