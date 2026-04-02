import { useMemo } from 'react';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber.js';
import { GymCard } from './GymCard.jsx';
import { ActivityFeed } from './ActivityFeed.jsx';

export function DashboardPanel({ gyms, selectedGymId, onSelectGym, feed, wsStatus, simulatorStatus }) {
  const selectedGym = useMemo(() => gyms.find((gym) => String(gym.id) === String(selectedGymId)) || gyms[0] || null, [gyms, selectedGymId]);
  const selectedOccupancy = useAnimatedNumber(Number(selectedGym?.current_occupancy || 0));
  const selectedRevenue = useAnimatedNumber(Number(selectedGym?.today_revenue || 0));

  return (
    <section className="dashboard-panel">
      <div className="dashboard-hero card">
        <div>
          <div className="card-header compact">
            <div>
              <h3>Dashboard</h3>
              <p>Gym selector, realtime occupancy, revenue ticker, live feed</p>
            </div>
          </div>

          <label className="field selector">
            <span>Gym selector</span>
            <select value={selectedGym?.id || ''} onChange={(event) => onSelectGym(event.target.value)}>
              {gyms.map((gym) => (
                <option key={gym.id} value={gym.id}>{gym.name}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="ticker-grid">
          <div className="ticker-card">
            <span>Occupancy</span>
            <strong>{Math.round(selectedOccupancy)}</strong>
            <small>{selectedGym?.capacity || 0} capacity</small>
          </div>
          <div className="ticker-card">
            <span>Revenue</span>
            <strong>₹{Math.round(selectedRevenue).toLocaleString('en-IN')}</strong>
            <small>live ticker</small>
          </div>
          <div className="ticker-card status">
            <span>WS</span>
            <strong className={`ws-copy ${wsStatus === 'open' ? 'connected' : 'disconnected'}`}>{wsStatus}</strong>
            <small>{simulatorStatus.running ? `${simulatorStatus.speedMultiplier}x simulator` : 'paused'}</small>
          </div>
        </div>
      </div>

      <div className="gym-grid-wrap">
        {gyms.map((gym) => (
          <button key={gym.id} type="button" className={`gym-select ${String(gym.id) === String(selectedGym?.id) ? 'active' : ''}`} onClick={() => onSelectGym(gym.id)}>
            <GymCard gym={gym} />
          </button>
        ))}
      </div>

      <ActivityFeed events={feed} />
    </section>
  );
}