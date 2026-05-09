import WebSocket from 'ws';
import axios from 'axios';

const VEXIS_WS = 'wss://vexisfinder.up.railway.app';
const APIS = [
  'https://ws.vanishnotifier.org/recent',
  'https://ws.vanishnotifier.org/bots'
];

let ws;

function connectWebSocket() {
  ws = new WebSocket(VEXIS_WS);
  
  ws.on('open', () => {
    console.log('Connected to Vexis WebSocket');
    startPolling();
  });
  
  ws.on('error', (err) => console.error('WebSocket error:', err.message));
  ws.on('close', () => {
    console.log('Disconnected, reconnecting in 3s...');
    setTimeout(connectWebSocket, 3000);
  });
}

async function fetchAndSend() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  
  for (const api of APIS) {
    try {
      const response = await axios.get(api, { timeout: 5000 });
      const logMessage = `[${api.split('/').pop()}] ${JSON.stringify(response.data)}`;
      ws.send(logMessage);
      console.log(`Sent log from ${api}`);
    } catch (err) {
      console.error(`Failed to fetch ${api}:`, err.message);
    }
  }
}

let pollInterval;
function startPolling() {
  if (pollInterval) clearInterval(pollInterval);
  fetchAndSend(); // Send immediately
  pollInterval = setInterval(fetchAndSend, 5000); // Then every 5 seconds
}

connectWebSocket();
