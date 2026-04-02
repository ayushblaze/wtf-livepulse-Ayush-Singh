import { useEffect, useRef, useState } from 'react';

const socketUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3001/ws';

export function useWebSocket(onMessage) {
  const socketRef = useRef(null);
  const messageRef = useRef(onMessage);
  const [status, setStatus] = useState('connecting');

  messageRef.current = onMessage;

  useEffect(() => {
    let alive = true;
    let retry = null;

    const connect = () => {
      const socket = new WebSocket(socketUrl);
      socketRef.current = socket;

      socket.onopen = () => alive && setStatus('open');
      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);
        messageRef.current?.(message);
      };
      socket.onclose = () => {
        if (!alive) {
          return;
        }
        setStatus('reconnecting');
        retry = setTimeout(connect, 1500);
      };
      socket.onerror = () => socket.close();
    };

    connect();

    return () => {
      alive = false;
      if (retry) {
        clearTimeout(retry);
      }
      socketRef.current?.close();
    };
  }, []);

  return status;
}