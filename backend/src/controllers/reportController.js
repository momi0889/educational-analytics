const Student = require('../models/Student');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const Lesson = require('../models/Lesson');
const { calculateSystemAnalytics } = require('../services/analyticsService');
const { forecastSystem } = require('../services/forecastingService');
const { runDataQualityCheck } = require('../services/dataQualityService');

const getReportData = async (req, res, next) => {
  try {
    const [
      students, grades, attendance, lessons,
      analytics, dataQuality
    ] = await Promise.all([
      Student.find({ isActive: true }),
      Grade.find({}),
      Attendance.find({}),
      Lesson.find({}),
      calculateSystemAnalytics(),
      runDataQualityCheck()
    ]);

    const forecast = await forecastSystem(students.map(s => s._id));

    // Status distribution
    const statusDist = { risk: 0, needs_attention: 0, declined: 0, improved: 0, stable: 0 };
    students.forEach(s => { if (statusDist[s.status] !== undefined) statusDist[s.status]++; });

    // Top / bottom performers
    const sorted = [...(analytics.studentAnalytics || [])].sort((a, b) => b.performanceIndex - a.performanceIndex);
    const top3 = sorted.slice(0, 3).map(s => ({
      name: s.student?.fullName || s.student?.firstName || 'Student',
      score: s.performanceIndex,
      group: s.student?.group
    }));
    const bottom3 = sorted.slice(-3).map(s => ({
      name: s.student?.fullName || s.student?.firstName || 'Student',
      score: s.performanceIndex,
      group: s.student?.group
    }));

    // Subject analysis
    const subjectData = analytics.subjectAverages || [];
    const bestSubject = subjectData.length > 0
      ? subjectData.reduce((a, b) => a.avg > b.avg ? a : b)
      : null;
    const worstSubject = subjectData.length > 0
      ? subjectData.reduce((a, b) => a.avg < b.avg ? a : b)
      : null;

    // Attendance by status
    const presentCount = attendance.filter(a => a.status === 'present').length;
    const absentCount = attendance.filter(a => a.status === 'absent').length;
    const lateCount = attendance.filter(a => a.status === 'late').length;

    // Lesson stats
    const completedLessons = lessons.filter(l => l.status === 'completed').length;
    const scheduledLessons = lessons.filter(l => l.status === 'scheduled').length;
    const autoScheduled = lessons.filter(l => l.isAutoScheduled).length;

    res.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        systemStats: {
          totalStudents: students.length,
          totalGrades: grades.length,
          totalAttendanceRecords: attendance.length,
          totalLessons: lessons.length,
          avgPerformance: analytics.avgPerformance,
          avgAttendance: analytics.avgAttendance,
          avgGrade: grades.length > 0
            ? Math.round(grades.reduce((s, g) => s + g.score, 0) / grades.length * 10) / 10
            : 0
        },
        statusDistribution: statusDist,
        riskSummary: {
          atRisk: statusDist.risk,
          needsAttention: statusDist.needs_attention,
          declined: statusDist.declined,
          improved: statusDist.improved,
          stable: statusDist.stable,
          atRiskPercent: students.length > 0
            ? Math.round((statusDist.risk / students.length) * 100)
            : 0
        },
        forecastSummary: forecast.summary,
        subjectAnalysis: { subjects: subjectData, bestSubject, worstSubject },
        performers: { top3, bottom3 },
        attendanceSummary: { present: presentCount, absent: absentCount, late: lateCount },
        lessonStats: { total: lessons.length, completed: completedLessons, scheduled: scheduledLessons, autoScheduled },
        dataQuality,
        groups: [...new Set(students.map(s => s.group))].sort()
      }
    });
  } catch (err) { next(err); }
};

module.exports = { getReportData };
