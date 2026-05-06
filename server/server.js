const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

// In-memory message store
const messages = [];

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Send past messages to the newly connected user
  socket.emit('past_messages', messages);

  socket.on('send_message', (data) => {
    // data should contain { username, text, timestamp }
    const message = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      username: data.username || 'Anonymous',
      text: data.text,
      timestamp: new Date().toISOString(),
    };
    
    messages.push(message);

    // Broadcast to all clients
    io.emit('new_message', message);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
