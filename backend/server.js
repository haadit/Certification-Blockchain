const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '.env') });

// Log environment status
console.log('Environment loaded:', {
  NODE_ENV: process.env.NODE_ENV,
  PORT: process.env.PORT,
  hasPrivateKey: !!process.env.PRIVATE_KEY,
  hasRpcUrl: !!process.env.RPC_URL,
  hasSupabaseUrl: !!process.env.SUPABASE_URL,
  hasContractAddress: !!process.env.CONTRACT_ADDRESS
});

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
// Configure CORS for production
const corsOptions = {
  origin: process.env.FRONTEND_URL || process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : '*',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging middleware for debugging
app.use((req, res, next) => {
  if (req.path.includes('/api/certificates')) {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  }
  next();
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve template images from template_img folder
app.use('/templates', express.static(path.join(__dirname, '..', 'template_img')));

// Routes
const certificatesRouter = require('./routes/certificates');
app.use('/api/certificates', certificatesRouter);

// Log registered routes for debugging
console.log('\n=== Registered Certificate Routes ===');
certificatesRouter.stack.forEach((middleware, index) => {
  if (middleware.route) {
    const methods = Object.keys(middleware.route.methods).map(m => m.toUpperCase()).join(',');
    console.log(`${index + 1}. ${methods} ${middleware.route.path}`);
  } else if (middleware.name === 'router') {
    console.log(`${index + 1}. [Router] ${middleware.regexp}`);
  } else if (middleware.name !== 'bound dispatch') {
    console.log(`${index + 1}. [Middleware] ${middleware.name || 'unnamed'}`);
  }
});
console.log('=====================================\n');

app.use('/api/upload', require('./routes/upload'));
app.use('/api/verify', require('./routes/verify'));
app.use('/api/institutions', require('./routes/institutions'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'Certificate Verification Backend'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// 404 handler - log what route was requested for debugging
app.use((req, res) => {
  console.log(`[404] Route not found: ${req.method} ${req.originalUrl}`);
  console.log(`[404] Available routes for this path: Check registered routes above`);
  res.status(404).json({ 
    error: 'Route not found',
    method: req.method,
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
