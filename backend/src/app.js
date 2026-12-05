const env = require('./config/env');
const { configureCloudinary } = require('./config/cloudinary');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const AppError = require('./utils/AppError');
const authRoutes = require('./routes/auth');
const adminUserRoutes = require('./routes/adminUsers');
const studentProfileRoutes = require('./routes/studentProfile');
const studentProjectRoutes = require('./routes/studentProjects');
const adminProjectRoutes = require('./routes/adminProjects');
const studentCertificateRoutes = require('./routes/studentCertificates');
const adminPerformanceRoutes = require('./routes/adminPerformance');
const studentPerformanceRoutes = require('./routes/studentPerformance');
const adminCertificateRoutes = require('./routes/adminCertificates');
const publicPortfolioRoutes = require('./routes/publicPortfolio');
const adminAnalyticsRoutes = require('./routes/adminAnalytics');
const mongoInputGuard = require('./middleware/mongoInputGuard');

const app = express();
const allowedOrigins = env.CLIENT_URL.split(',').map((origin) => origin.trim());

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({
  credentials: true,
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new AppError('Origin is not allowed by CORS.', 403));
  },
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(mongoInputGuard);

configureCloudinary(env);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/public', publicPortfolioRoutes);
app.use('/api/v1/admin', adminUserRoutes);
app.use('/api/v1/admin/projects', adminProjectRoutes);
app.use('/api/v1/admin/performance', adminPerformanceRoutes);
app.use('/api/v1/admin/certificates', adminCertificateRoutes);
app.use('/api/v1/admin/analytics', adminAnalyticsRoutes);
app.use('/api/v1/student', studentProfileRoutes);
app.use('/api/v1/student/projects', studentProjectRoutes);
app.use('/api/v1/student/certificates', studentCertificateRoutes);
app.use('/api/v1/student', studentPerformanceRoutes);

app.use((req, _res, next) => next(new AppError(`Route ${req.method} ${req.originalUrl} not found.`, 404)));

app.use((err, _req, res, _next) => {
  const statusCode = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  const message = statusCode >= 500 && env.NODE_ENV === 'production'
    ? 'Internal server error.'
    : err.message || 'Internal server error.';
  if (statusCode >= 500) console.error(err);
  const errors = Array.isArray(err.errors) ? err.errors : [];
  return res.status(statusCode).json({ success: false, message, errors });
});

module.exports = app;

