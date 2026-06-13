const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

const authRoutes      = require('./routes/auth');
const studentRoutes   = require('./routes/students');
const gradeRoutes     = require('./routes/grades');
const attendanceRoutes= require('./routes/attendance');
const analyticsRoutes = require('./routes/analytics');
const lessonRoutes    = require('./routes/lessons');
const riskRoutes      = require('./routes/risk');
const reportRoutes    = require('./routes/report');
const notifRoutes     = require('./routes/notifications');
const messageRoutes   = require('./routes/messages');
const chatRoutes      = require('./routes/chat');

const app = express();
connectDB();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

app.use('/api/auth',          authRoutes);
app.use('/api/students',      studentRoutes);
app.use('/api/grades',        gradeRoutes);
app.use('/api/attendance',    attendanceRoutes);
app.use('/api/analytics',     analyticsRoutes);
app.use('/api/lessons',       lessonRoutes);
app.use('/api/risk',          riskRoutes);
app.use('/api/report',        reportRoutes);
app.use('/api/notifications', notifRoutes);
app.use('/api/messages',      messageRoutes);
app.use('/api/chat',          chatRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', version: '4.0', timestamp: new Date().toISOString() })
);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n EduAnalytics v4.0 — AI Education SaaS\n http://localhost:${PORT}\n`);
});

module.exports = app;
