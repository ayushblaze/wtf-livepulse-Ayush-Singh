export function CrossGymView({ gyms }) {
  return (
    <section className="card panel">
      <div className="card-header">
        <div>
          <h3>Cross-Gym Revenue</h3>
          <p>30-day comparison</p>
        </div>
      </div>
      <div className="stack">
        {gyms.map((gym) => (
          <div key={gym.id} className="cross-row">
            <span>{gym.name}</span>
            <strong>₹{Number(gym.revenue_30d || 0).toLocaleString('en-IN')}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}