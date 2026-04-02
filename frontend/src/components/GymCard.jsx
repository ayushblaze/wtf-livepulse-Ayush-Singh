export function GymCard({ gym }) {
  const occupancyPct = Math.min(100, Math.round((gym.current_occupancy / gym.capacity) * 100) || 0);

  return (
    <article className="card gym-card">
      <div className="card-header">
        <div>
          <h3>{gym.name}</h3>
          <p>{gym.city}</p>
        </div>
        <div className="pill">{occupancyPct}%</div>
      </div>
      <div className="metric-row">
        <span>Occupancy</span>
        <strong>{gym.current_occupancy}/{gym.capacity}</strong>
      </div>
      <div className="metric-row">
        <span>Open check-ins</span>
        <strong>{gym.open_checkins}</strong>
      </div>
      <div className="metric-row">
        <span>Today revenue</span>
        <strong>₹{Number(gym.today_revenue || 0).toLocaleString('en-IN')}</strong>
      </div>
      <div className="meter"><span style={{ width: `${occupancyPct}%` }} /></div>
    </article>
  );
}