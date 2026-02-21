import http from 'http';
import app from './app';
import { config } from './config';
import { setupWebSocket } from './websocket';

const server = http.createServer(app);

// Initialize WebSocket
setupWebSocket(server);

server.listen(config.port, () => {
  console.log(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
});

export default server;
