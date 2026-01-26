require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectMongoDB = require('./config/db');
const apiRoutes = require('./routes/api');
const socketHandler = require('./socket');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// Database Connections
connectMongoDB();

// Routes
app.use('/api', apiRoutes);

// Socket.IO Setup
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_ORIGIN,
        methods: ["GET", "POST"]
    }
});

socketHandler(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Chat Server running on port ${PORT}`));
