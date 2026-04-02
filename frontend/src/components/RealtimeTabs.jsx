export function RealtimeTabs({ activeTab, onChange }) {
  const tabs = ['dashboard', 'analytics', 'anomalies', 'simulator'];

  return (
    <div className="tabs">
      {tabs.map((tab) => (
        <button key={tab} type="button" className={activeTab === tab ? 'tab active' : 'tab'} onClick={() => onChange(tab)}>
          {tab}
        </button>
      ))}
    </div>
  );
}