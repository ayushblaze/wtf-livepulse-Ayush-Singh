import { WebSocketServer } from 'ws';

export function createRealtimeServer(httpServer, { path }) {
  const wss = new WebSocketServer({ server: httpServer, path });

  wss.on('connection', (socket) => {
    socket.send(JSON.stringify({ type: 'CONNECTED', payload: { timestamp: new Date().toISOString() } }));
  });

  function broadcast(type, payload) {
    const message = JSON.stringify({ type, payload, timestamp: new Date().toISOString() });
    for (const client of wss.clients) {
      if (client.readyState === client.OPEN) {
        client.send(message);
      }
    }
  }

  return { wss, broadcast };
}