const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000", // Frontend URL
        methods: ["GET", "POST"]
    }
});

// Socket.IO Connection Handler
io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join', (userId) => {
        socket.join(`user:${userId}`);
        console.log(`User ${userId} joined room user:${userId}`);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const initCleanupCron = require('./cron/cleanupCron');

// Initialize Cron Jobs
initCleanupCron();

// Make io available in routes
app.use((req, res, next) => {
    req.io = io;
    next();
});

const authRoutes = require('./routes/authRoutes');
const jobRoutes = require('./routes/jobRoutes');
const messageRoutes = require('./routes/messageRoutes');

app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);
app.use('/jobs', jobRoutes);
app.use('/messages', messageRoutes);
app.use('/notifications', require('./routes/notificationRoutes'));

app.get('/', (req, res) => {
    res.send('JasaTetangga Backend is running');
});

// Export server instead of app for testing/start scripts if needed, 
// but usually index.js starts it. 
// Wait, index.js likely imports app and calls listen. 
// We need to check index.js to see how it starts the server.
module.exports = { app, server };
