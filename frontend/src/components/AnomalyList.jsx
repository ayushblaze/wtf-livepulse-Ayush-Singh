export function AnomalyList({ anomalies, onDismiss }) {
  return (
    <section className="card panel">
      <div className="card-header">
        <div>
          <h3>Anomalies</h3>
          <p>Active risk signals</p>
        </div>
      </div>
      <div className="stack">
        {anomalies.map((anomaly) => (
          <div key={anomaly.id} className={`anomaly ${anomaly.severity}`}>
            <div>
              <strong>{anomaly.title}</strong>
              <p>{anomaly.description}</p>
            </div>
            {!anomaly.dismissed_at && (
              <button type="button" onClick={() => onDismiss(anomaly.id)}>Dismiss</button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}