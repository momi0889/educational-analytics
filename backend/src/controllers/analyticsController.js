const { calculateStudentAnalytics, calculateSystemAnalytics } = require('../services/analyticsService');
const { forecastStudent, forecastSystem } = require('../services/forecastingService');
const Student = require('../models/Student');

// Fast KPIs using DB aggregation — never loads all students into memory
const getKPIs = async (_req, res, next) => {
  try {
    const [analytics, statusAgg] = await Promise.all([
      calculateSystemAnalytics(),
      Student.aggregate([
        { $match: { isActive: true } },
        {
          $group: {
            _id: null,
            atRiskCount:      { $sum: { $cond: [{ $in: ['$status', ['risk', 'declined']] }, 1, 0] } },
            improvingCount:   { $sum: { $cond: [{ $eq: ['$status', 'improved'] }, 1, 0] } },
            decliningCount:   { $sum: { $cond: [{ $eq: ['$status', 'declined'] }, 1, 0] } }
          }
        }
      ])
    ]);

    const counts = statusAgg[0] ?? { atRiskCount: 0, improvingCount: 0, decliningCount: 0 };

    res.json({
      success: true,
      data: {
        totalStudents:    analytics.totalStudents,
        avgPerformance:   analytics.avgPerformance,
        avgAttendance:    analytics.avgAttendance,
        riskDistribution: analytics.riskDistribution,
        atRiskCount:      counts.atRiskCount,
        improvingCount:   counts.improvingCount,
        decliningCount:   counts.decliningCount
      }
    });
  } catch (err) {
    next(err);
  }
};

const getSystemAnalytics = async (_req, res, next) => {
  try {
    const analytics = await calculateSystemAnalytics();
    res.json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
};

const getStudentAnalytics = async (req, res, next) => {
  try {
    const analytics = await calculateStudentAnalytics(req.params.studentId);
    res.json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
};

// Forecast page — limited to 200 students to keep response fast
const getSystemForecast = async (_req, res, next) => {
  try {
    const students = await Student.find({ isActive: true }, '_id firstName lastName studentId group')
      .limit(200)
      .sort({ lastName: 1 });

    const result = await forecastSystem(students.map((s) => s._id));

    result.forecasts = result.forecasts.map((f) => {
      const student = students.find((s) => String(s._id) === f.studentId);
      return { ...f, student };
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

const getStudentForecast = async (req, res, next) => {
  try {
    const forecast = await forecastStudent(req.params.studentId);
    res.json({ success: true, data: forecast });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getKPIs,
  getSystemAnalytics,
  getStudentAnalytics,
  getSystemForecast,
  getStudentForecast
};
