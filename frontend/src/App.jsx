import { useEffect, useMemo, useRef, useState } from 'react';
import { request } from './api/client.js';
import { useWebSocket } from './hooks/useWebSocket.js';
import { RealtimeTabs } from './components/RealtimeTabs.jsx';
import { StatusIndicator } from './components/StatusIndicator.jsx';
import { DashboardPanel } from './components/DashboardPanel.jsx';
import { AnalyticsPanel } from './components/AnalyticsPanel.jsx';
import { AnomaliesTable } from './components/AnomaliesTable.jsx';
import { SimulatorControl } from './components/SimulatorControl.jsx';

export default function App() {
  const [gyms, setGyms] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [crossGym, setCrossGym] = useState([]);
  const [selectedGymId, setSelectedGymId] = useState(null);
  const [selectedAnalytics, setSelectedAnalytics] = useState(null);
  const [feed, setFeed] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [simulatorStatus, setSimulatorStatus] = useState({ running: false, speedMultiplier: 1, tickIntervalMs: 2000 });
  const selectedGymRef = useRef(null);

  async function loadSummary() {
    const [gymsResponse, anomaliesResponse, crossGymResponse, simulatorResponse] = await Promise.all([
      request('/api/gyms'),
      request('/api/anomalies'),
      request('/api/analytics/cross-gym'),
      request('/api/simulator/status')
    ]);

    const gymsData = gymsResponse.data || [];
    setGyms(gymsData);
    setAnomalies(anomaliesResponse.data || []);
    setCrossGym(crossGymResponse.data || []);
    setSimulatorStatus(simulatorResponse.data || { running: false, speedMultiplier: 1, tickIntervalMs: 2000 });

    const nextSelected = selectedGymRef.current || gymsData[0]?.id || null;
    if (nextSelected && !selectedGymRef.current) {
      setSelectedGymId(nextSelected);
    }

    if (nextSelected) {
      const analyticsResponse = await request(`/api/gyms/${nextSelected}/analytics`);
      setSelectedAnalytics(analyticsResponse.data || null);
    }
  }

  async function refreshSelectedGym(gymId = selectedGymRef.current) {
    if (!gymId) {
      return;
    }

    const [gymsResponse, analyticsResponse, anomaliesResponse, crossGymResponse, simulatorResponse] = await Promise.all([
      request('/api/gyms'),
      request(`/api/gyms/${gymId}/analytics`),
      request('/api/anomalies'),
      request('/api/analytics/cross-gym'),
      request('/api/simulator/status')
    ]);

    setGyms(gymsResponse.data || []);
    setSelectedAnalytics(analyticsResponse.data || null);
    setAnomalies(anomaliesResponse.data || []);
    setCrossGym(crossGymResponse.data || []);
    setSimulatorStatus(simulatorResponse.data || { running: false, speedMultiplier: 1, tickIntervalMs: 2000 });
  }

  async function dismissAnomaly(id) {
    await request(`/api/anomalies/${id}/dismiss`, { method: 'PATCH', body: JSON.stringify({ dismissedBy: 'dashboard' }) });
    await refreshSelectedGym();
  }

  async function simulatorAction(action) {
    await request(`/api/simulator/${action}`, { method: 'POST' });
    await refreshSelectedGym();
  }

  async function speedChange(speedMultiplier) {
    await request('/api/simulator/speed', { method: 'PATCH', body: JSON.stringify({ speedMultiplier }) });
    await refreshSelectedGym();
  }

  const wsStatus = useWebSocket((message) => {
    setFeed((current) => [{ ...message }, ...current].slice(0, 40));

    if (['CHECKIN_EVENT', 'CHECKOUT_EVENT', 'PAYMENT_EVENT', 'ANOMALY_DETECTED', 'ANOMALY_RESOLVED', 'SIMULATOR_SPEED_CHANGED'].includes(message.type)) {
      refreshSelectedGym().catch(() => {});
    }
  });

  useEffect(() => {
    loadSummary().catch(console.error);
  }, []);

  useEffect(() => {
    selectedGymRef.current = selectedGymId;
  }, [selectedGymId]);

  useEffect(() => {
    if (!selectedGymId) {
      setSelectedAnalytics(null);
      return;
    }

    let cancelled = false;

    request(`/api/gyms/${selectedGymId}/analytics`)
      .then((response) => {
        if (!cancelled) {
          setSelectedAnalytics(response.data || null);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          console.error(error);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedGymId]);

  const headline = useMemo(() => {
    const open = gyms.reduce((sum, gym) => sum + Number(gym.open_checkins || 0), 0);
    const revenue = gyms.reduce((sum, gym) => sum + Number(gym.today_revenue || 0), 0);
    return { open, revenue };
  }, [gyms]);

  const tabs = {
    dashboard: (
      <DashboardPanel
        gyms={gyms}
        selectedGymId={selectedGymId}
        onSelectGym={setSelectedGymId}
        feed={feed}
        wsStatus={wsStatus}
        simulatorStatus={simulatorStatus}
      />
    ),
    analytics: <AnalyticsPanel analytics={selectedAnalytics} />,
    anomalies: <AnomaliesTable anomalies={anomalies} onDismiss={dismissAnomaly} />,
    simulator: <SimulatorControl simulatorStatus={simulatorStatus} onAction={simulatorAction} onSpeedChange={speedChange} />
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">WTF LivePulse</p>
          <h1>Real-time multi-gym intelligence</h1>
          <p className="lede">Live occupancy, analytics, anomalies, and simulator control across the network.</p>
        </div>
        <div className="status-card">
          <StatusIndicator status={wsStatus} />
          <strong>{headline.open} open check-ins</strong>
          <span>₹{headline.revenue.toLocaleString('en-IN')} today</span>
          <span>{anomalies.filter((anomaly) => anomaly.status === 'open').length} open anomalies</span>
          <span>{simulatorStatus.speedMultiplier}x simulator speed</span>
        </div>
      </header>

      <RealtimeTabs activeTab={activeTab} onChange={setActiveTab} />
      {tabs[activeTab]}
      <section className="card cross-section">
        <div className="card-header">
          <div>
            <h3>Cross-gym revenue</h3>
            <p>30-day comparison</p>
          </div>
        </div>
        <div className="cross-grid">
          {crossGym.map((gym) => (
            <div key={gym.id} className="cross-card">
              <strong>{gym.name}</strong>
              <span>₹{Number(gym.revenue_30d || 0).toLocaleString('en-IN')}</span>
              <small>{gym.paying_members} paying members</small>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}