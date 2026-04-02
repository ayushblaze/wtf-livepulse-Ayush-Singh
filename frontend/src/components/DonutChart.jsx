export function DonutChart({ data }) {
  const newMembers = Number(data.newMembers || 0);
  const renewals = Number(data.renewals || 0);
  const total = Math.max(1, newMembers + renewals);
  const newOffset = (renewals / total) * 100;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut">
        <circle cx="60" cy="60" r="42" className="donut-track" />
        <circle
          cx="60"
          cy="60"
          r="42"
          className="donut-new"
          strokeDasharray={`${newMembers / total * 264} 264`}
          strokeDashoffset="0"
        />
        <circle
          cx="60"
          cy="60"
          r="42"
          className="donut-renewal"
          strokeDasharray={`${renewals / total * 264} 264`}
          strokeDashoffset={`${-newOffset * 2.64}`}
        />
      </svg>
      <div className="donut-legend">
        <span>New {newMembers}</span>
        <span>Renewal {renewals}</span>
      </div>
    </div>
  );
}