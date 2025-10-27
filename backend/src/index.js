// Run: npm i ws
const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

const rooms = {}; // { roomName: Set of clients }

wss.on('connection', (ws) => {
  ws.room = null; // to store which room the client joined

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);

      // 1️ Handle joining a room
      if (data.type === 'join') {
        const roomName = data.room;
        ws.room = roomName;

        // create room if not exists
        if (!rooms[roomName]) rooms[roomName] = new Set();
        rooms[roomName].add(ws);

        ws.send(JSON.stringify({
          type: 'system',
          message: `Joined room: ${roomName}`
        }));
      }

      // 2️ Handle sending message
      else if (data.type === 'message' && ws.room) {
        const roomName = ws.room;
        const payload = JSON.stringify({
          type: 'message',
          sender: data.sender,
          message: data.message
        });

        // broadcast to everyone in that room
        for (const client of rooms[roomName]) {
          if (client.readyState === WebSocket.OPEN) {
            client.send(payload);
          }
        }
      }

      else {
        ws.send(JSON.stringify({
          type: 'error',
          message: 'Invalid request or join a room first.'
        }));
      }

    } catch (err) {
      ws.send(JSON.stringify({ type: 'error', message: 'Invalid JSON format' }));
    }
  });

  // Clean up when user disconnects
  ws.on('close', () => {
    if (ws.room && rooms[ws.room]) {
      rooms[ws.room].delete(ws);
      if (rooms[ws.room].size === 0) delete rooms[ws.room];
    }
  });
});

console.log('WebSocket chatapp server running on ws://localhost:8080');
