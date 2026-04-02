export function SimulatorControl({ simulatorStatus, onAction, onSpeedChange }) {
  return (
    <section className="card panel">
      <div className="card-header">
        <div>
          <h3>Simulator Control</h3>
          <p>Live generation loop</p>
        </div>
      </div>

      <div className="stack">
        <div className="control-row">
          <button type="button" onClick={() => onAction('start')}>Start</button>
          <button type="button" onClick={() => onAction('stop')}>Stop</button>
          <button type="button" onClick={() => onAction('reset')}>Reset</button>
        </div>

        <label className="field">
          <span>Speed</span>
          <select value={simulatorStatus.speedMultiplier} onChange={(event) => onSpeedChange(Number(event.target.value))}>
            <option value={1}>1x</option>
            <option value={5}>5x</option>
            <option value={10}>10x</option>
          </select>
        </label>

        <div className="metric-row subtle">
          <span>Loop</span>
          <strong>{simulatorStatus.running ? 'running' : 'stopped'}</strong>
        </div>
      </div>
    </section>
  );
}