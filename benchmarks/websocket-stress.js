const wsUrl = process.env.WS_URL || 'ws://localhost:3000/ws';
const connections = Number(process.env.CONNECTIONS || 25);

async function main() {
  const sockets = [];
  let opened = 0;

  await Promise.all(
    Array.from({ length: connections }, async () => {
      await new Promise((resolve, reject) => {
        const socket = new WebSocket(wsUrl);
        sockets.push(socket);
        socket.onopen = () => {
          opened += 1;
          resolve();
        };
        socket.onerror = reject;
      });
    })
  );

  console.log(JSON.stringify({ opened, connections }, null, 2));
  sockets.forEach((socket) => socket.close());
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});