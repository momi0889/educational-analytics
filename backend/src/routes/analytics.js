const express = require('express');
const router = express.Router();
const {
  getKPIs,
  getSystemAnalytics,
  getStudentAnalytics,
  getSystemForecast,
  getStudentForecast
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/kpis', getKPIs);
router.get('/system', getSystemAnalytics);
router.get('/forecast', getSystemForecast);
router.get('/student/:studentId', getStudentAnalytics);
router.get('/forecast/:studentId', getStudentForecast);

module.exports = router;
