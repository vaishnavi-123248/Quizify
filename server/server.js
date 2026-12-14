require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const app = require('./app');
const { setupLiveSocket } = require('./utilities/liveSocketHandler');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);
    const io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        methods: ['GET', 'POST'],
        credentials: true,
      },
    });

    setupLiveSocket(io);

    server.listen(PORT, () => {
      console.log(`Quizify backend server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start Quizify server:', err.message);
    process.exit(1);
  }
};

startServer();
