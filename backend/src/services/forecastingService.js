const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');

// Ordinary least-squares linear regression
const linearRegression = (data) => {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0] ?? 0, r2: 0 };

  const sumX = data.reduce((sum, _, i) => sum + i, 0);
  const sumY = data.reduce((sum, y) => sum + y, 0);
  const sumXY = data.reduce((sum, y, i) => sum + i * y, 0);
  const sumXX = data.reduce((sum, _, i) => sum + i * i, 0);

  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return { slope: 0, intercept: sumY / n, r2: 0 };

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const yMean = sumY / n;
  const ssTot = data.reduce((sum, y) => sum + Math.pow(y - yMean, 2), 0);
  const ssRes = data.reduce(
    (sum, y, i) => sum + Math.pow(y - (slope * i + intercept), 2),
    0
  );
  const r2 = ssTot !== 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  return { slope, intercept, r2 };
};

// Simple N-period moving average (nulls for first N-1 entries)
const movingAverage = (data, period = 3) =>
  data.map((_, i) => {
    if (i < period - 1) return null;
    const slice = data.slice(i - period + 1, i + 1);
    return Math.round((slice.reduce((s, v) => s + v, 0) / slice.length) * 100) / 100;
  });

const classifyTrend = (slope) => {
  if (slope > 0.4) return 'improving';
  if (slope < -0.4) return 'declining';
  return 'stable';
};

const forecastStudent = async (studentId) => {
  const [grades, attendance] = await Promise.all([
    Grade.find({ student: studentId }).sort({ date: 1 }),
    Attendance.find({ student: studentId }).sort({ date: 1 })
  ]);

  const gradeScores = grades.map((g) => g.score);
  const gradeReg = linearRegression(gradeScores);

  const nextGradePrediction = Math.round(
    Math.max(0, Math.min(100, gradeReg.slope * gradeScores.length + gradeReg.intercept)) * 100
  ) / 100;

  const gradeTrend = classifyTrend(gradeReg.slope);
  const ma3 = movingAverage(gradeScores, 3).filter((v) => v !== null);

  // Monthly attendance rates
  const monthlyAtt = {};
  attendance.forEach((a) => {
    const key = new Date(a.date).toISOString().slice(0, 7);
    if (!monthlyAtt[key]) monthlyAtt[key] = { weight: 0, total: 0 };
    monthlyAtt[key].total++;
    if (a.status === 'present') monthlyAtt[key].weight += 1;
    else if (a.status === 'late') monthlyAtt[key].weight += 0.5;
    else if (a.status === 'excused') monthlyAtt[key].weight += 1;
  });

  const attRates = Object.entries(monthlyAtt)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, v]) => ({ month, rate: Math.round((v.weight / v.total) * 10000) / 100 }));

  const attValues = attRates.map((r) => r.rate);
  const attReg = linearRegression(attValues);
  const attendanceTrend = classifyTrend(attReg.slope);

  // At-risk detection rules
  const recentGrades = gradeScores.slice(-5);
  const recentAvg = recentGrades.length > 0
    ? recentGrades.reduce((s, v) => s + v, 0) / recentGrades.length
    : 100;

  const latestAttRate = attValues.length > 0 ? attValues[attValues.length - 1] : 100;

  const isAtRisk =
    gradeTrend === 'declining' ||
    recentAvg < 55 ||
    latestAttRate < 60 ||
    (attendanceTrend === 'declining' && recentAvg < 65);

  return {
    studentId: String(studentId),
    gradeTrend,
    gradeSlope: Math.round(gradeReg.slope * 100) / 100,
    nextGradePrediction,
    gradeHistory: gradeScores,
    movingAverage: ma3,
    attendanceTrend,
    attendanceHistory: attRates,
    isAtRisk,
    confidenceScore: Math.round(gradeReg.r2 * 100)
  };
};

const forecastSystem = async (studentIds) => {
  const forecasts = await Promise.all(studentIds.map(forecastStudent));

  const atRiskStudents = forecasts.filter((f) => f.isAtRisk);
  const improvingStudents = forecasts.filter((f) => f.gradeTrend === 'improving');
  const decliningStudents = forecasts.filter((f) => f.gradeTrend === 'declining');
  const stableStudents = forecasts.filter((f) => f.gradeTrend === 'stable');

  return {
    forecasts,
    summary: {
      total: forecasts.length,
      atRiskCount: atRiskStudents.length,
      improvingCount: improvingStudents.length,
      decliningCount: decliningStudents.length,
      stableCount: stableStudents.length
    }
  };
};

module.exports = { forecastStudent, forecastSystem };
