const express = require('express');
const cors = require('cors');
const { initDb } = require('./db/connection');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for the MVP
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/communities', require('./routes/communities'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/comments', require('./routes/comments'));

// Basic Health Check Route
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Reddit Clone Backend is running!' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

// Initialize database schema and start server
const startServer = async () => {
  try {
    // Run schema migrations on startup
    await initDb();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server successfully started on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to initialize database. Server cannot start.', err);
    process.exit(1);
  }
};

startServer();
