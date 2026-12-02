const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const initDatabase = require('./config/initDb');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const hotelRoutes = require('./routes/hotelRoutes');
const roomRoutes = require('./routes/roomRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API routes
app.use('/api/hotels', hotelRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Hotel Management API is running' });
});

// Centralized error handler
app.use(errorHandler);

// Initialize DB and start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Hotel Management Server running on http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('Failed to initialize database on startup:', err.message);
  app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT} (Database pending connection)`);
  });
});
