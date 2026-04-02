const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function HeatmapGrid({ heatmap }) {
  const cells = heatmap.slice(0, 56);
  const max = Math.max(1, ...cells.map((cell) => Number(cell.checkins || 0)));

  return (
    <div className="heatmap-grid">
      <div className="heatmap-labels">
        {labels.map((label) => <span key={label}>{label}</span>)}
      </div>
      <div className="heatmap-cells">
        {cells.map((cell, index) => {
          const intensity = Number(cell.checkins || 0) / max;
          return (
            <div
              key={`${cell.hourBucket || index}`}
              className="heat-cell"
              title={`${cell.hourBucket || ''} • ${cell.checkins} check-ins`}
              style={{ opacity: 0.2 + intensity * 0.8 }}
            />
          );
        })}
      </div>
    </div>
  );
}