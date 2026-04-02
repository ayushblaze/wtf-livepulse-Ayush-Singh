export function StatusIndicator({ status }) {
  const connected = status === 'open';

  return (
    <div className={`ws-status ${connected ? 'connected' : 'disconnected'}`}>
      <span className="ws-dot" />
      <span>{connected ? 'connected' : 'reconnecting'}</span>
    </div>
  );
}