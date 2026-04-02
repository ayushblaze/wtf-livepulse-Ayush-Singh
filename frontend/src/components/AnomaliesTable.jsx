export function AnomaliesTable({ anomalies, onDismiss }) {
  return (
    <section className="card panel">
      <div className="card-header">
        <div>
          <h3>Anomalies</h3>
          <p>Open, dismissed, and resolved states</p>
        </div>
      </div>

      <div className="table-shell">
        <table>
          <thead>
            <tr>
              <th>Gym</th>
              <th>Type</th>
              <th>Status</th>
              <th>Severity</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {anomalies.map((anomaly) => (
              <tr key={anomaly.id}>
                <td>{anomaly.gym_id}</td>
                <td>{anomaly.anomaly_type}</td>
                <td><span className={`status-pill ${anomaly.status}`}>{anomaly.status}</span></td>
                <td>{anomaly.severity}</td>
                <td>
                  {anomaly.status === 'open' ? <button type="button" onClick={() => onDismiss(anomaly.id)}>Dismiss</button> : <span className="muted">-</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}