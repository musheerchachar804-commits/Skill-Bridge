const express = require('express');
const http = require('http');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const { connectDB } = require('./config/db');
const { initSocket } = require('./sockets/socketHandler');
const { errorHandler } = require('./middleware/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const freelancerRoutes = require('./routes/freelancerRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const projectRoutes = require('./routes/projectRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const reportRoutes = require('./routes/reportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();
const server = http.createServer(app);
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

// Initialize Socket.IO only in long-running server mode
if (!isServerless) {
  initSocket(server);
}

// Build allowed CORS origins from CLIENT_URL plus local dev origins
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([
  ...configuredOrigins,
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173'
]);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  if (allowedOrigins.has(normalized)) return true;
  if (configuredOrigins.length === 0) return true;
  return /^https:\/\/skill-bridge-frontend[a-z0-9-]*\.vercel\.app$/.test(normalized);
};

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Static folder for local file uploads (not persistent on serverless)
if (!isServerless) {
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
}

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    platform: 'SkillBridge API',
    status: 'online',
    health: '/api/health',
    timestamp: new Date().toISOString()
  });
});

// Health Check (always responds without requiring DB write/startup)
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStates = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
  res.status(200).json({
    status: 'healthy',
    platform: 'SkillBridge API',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    environment: isServerless ? 'serverless' : (process.env.NODE_ENV || 'development'),
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// Ensure MongoDB is connected before handling API routes
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await connectDB();
    return next();
  } catch (err) {
    console.error('[Database Middleware] Connection error:', err.message);
    return res.status(503).json({
      success: false,
      message: 'Database connection is unavailable. Please verify MONGODB_URI configuration.'
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/freelancers', freelancerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);

// 404 Route Handler for undefined APIs
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' does not exist on this server.`
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Check if seed is needed in local development only
  if (process.env.NODE_ENV !== 'production') {
    try {
      const Category = require('./models/Category');
      const categoryCount = await Category.countDocuments();
      if (categoryCount === 0) {
        console.log('[SkillBridge] Empty database detected. Running automated initial seed...');
        const { seedDatabase } = require('./seed');
        await seedDatabase();
      }
    } catch (seedErr) {
      console.warn('[SkillBridge] Seed check note:', seedErr.message);
    }
  }

  server.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 SkillBridge Backend Server is running on port ${PORT}`);
    console.log(`📡 REST API: http://localhost:${PORT}/api`);
    console.log(`⚡ Socket.IO Ready`);
    console.log(`====================================================`);
  });
};

if (!isServerless) {
  startServer();
}

module.exports = app;
