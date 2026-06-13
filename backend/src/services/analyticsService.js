const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// Single-student analytics (used on individual student pages)
const calculateStudentAnalytics = async (studentId) => {
  const [grades, attendance] = await Promise.all([
    Grade.find({ student: studentId }).sort({ date: 1 }),
    Attendance.find({ student: studentId }).sort({ date: 1 })
  ]);

  const avgGrade = grades.length > 0
    ? grades.reduce((sum, g) => sum + g.score, 0) / grades.length : 0;

  const totalClasses = attendance.length;
  const presentWeight = attendance.reduce((sum, a) => {
    if (a.status === 'present' || a.status === 'excused') return sum + 1;
    if (a.status === 'late') return sum + 0.5;
    return sum;
  }, 0);
  const attendanceRate = totalClasses > 0 ? (presentWeight / totalClasses) * 100 : 0;

  const homeworkGrades = grades.filter(g => g.examType === 'homework');
  const homeworkCompletion = homeworkGrades.length > 0
    ? (homeworkGrades.filter(g => g.score >= 50).length / homeworkGrades.length) * 100 : 0;

  const performanceIndex = avgGrade * 0.60 + attendanceRate * 0.25 + homeworkCompletion * 0.15;

  let riskLevel;
  if (performanceIndex >= 75) riskLevel = 'low';
  else if (performanceIndex >= 55) riskLevel = 'medium';
  else riskLevel = 'high';

  const subjectMap = {};
  grades.forEach(g => {
    if (!subjectMap[g.subject]) subjectMap[g.subject] = [];
    subjectMap[g.subject].push(g.score);
  });
  const subjectGrades = {};
  Object.keys(subjectMap).forEach(subject => {
    const scores = subjectMap[subject];
    subjectGrades[subject] = {
      scores,
      avg: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length * 100) / 100,
      count: scores.length
    };
  });

  const monthlyGrades = {};
  grades.forEach(g => {
    const key = new Date(g.date).toISOString().slice(0, 7);
    if (!monthlyGrades[key]) monthlyGrades[key] = [];
    monthlyGrades[key].push(g.score);
  });
  const gradeTrend = Object.entries(monthlyGrades)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, scores]) => ({
      month,
      avg: Math.round(scores.reduce((s, v) => s + v, 0) / scores.length * 100) / 100
    }));

  return {
    studentId,
    avgGrade: Math.round(avgGrade * 100) / 100,
    attendanceRate: Math.round(attendanceRate * 100) / 100,
    homeworkCompletion: Math.round(homeworkCompletion * 100) / 100,
    performanceIndex: Math.round(performanceIndex * 100) / 100,
    riskLevel,
    totalGrades: grades.length,
    totalClasses,
    subjectGrades,
    gradeTrend
  };
};

// System-wide analytics — uses MongoDB aggregation (never loads all records into memory)
const calculateSystemAnalytics = async () => {
  const [totalStudents, gradeAgg, attendAgg, subjectAgg, riskAgg] = await Promise.all([
    Student.countDocuments({ isActive: true }),

    // Average grade across all students
    Grade.aggregate([
      { $group: { _id: '$student', avg: { $avg: '$score' } } },
      { $group: { _id: null, avgPerformance: { $avg: '$avg' } } }
    ]),

    // Attendance rate across all students (present+excused=1, late=0.5)
    Attendance.aggregate([
      {
        $group: {
          _id: '$student',
          total: { $sum: 1 },
          weighted: {
            $sum: {
              $switch: {
                branches: [
                  { case: { $eq: ['$status', 'present'] },  then: 1   },
                  { case: { $eq: ['$status', 'excused'] },  then: 1   },
                  { case: { $eq: ['$status', 'late'] },     then: 0.5 },
                ],
                default: 0
              }
            }
          }
        }
      },
      {
        $project: {
          rate: {
            $cond: [{ $gt: ['$total', 0] }, { $multiply: [{ $divide: ['$weighted', '$total'] }, 100] }, 0]
          }
        }
      },
      { $group: { _id: null, avgAttendance: { $avg: '$rate' } } }
    ]),

    // Average score per subject
    Grade.aggregate([
      { $group: { _id: '$subject', avg: { $avg: '$score' } } },
      { $sort: { _id: 1 } }
    ]),

    // Risk distribution from student.status field (set by seed)
    Student.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          low:    { $sum: { $cond: [{ $in: ['$status', ['improved', 'stable']] }, 1, 0] } },
          medium: { $sum: { $cond: [{ $eq: ['$status', 'needs_attention'] }, 1, 0] } },
          high:   { $sum: { $cond: [{ $in: ['$status', ['risk', 'declined']] }, 1, 0] } }
        }
      }
    ])
  ]);

  const avgPerformance = gradeAgg[0]?.avgPerformance ?? 0;
  const avgAttendance  = attendAgg[0]?.avgAttendance  ?? 0;
  const riskDist = riskAgg[0] ?? { low: 0, medium: 0, high: 0 };
  const subjectAverages = subjectAgg.map(s => ({
    subject: s._id,
    avg: Math.round(s.avg * 100) / 100
  }));

  return {
    totalStudents,
    avgPerformance:  Math.round(avgPerformance * 100) / 100,
    avgAttendance:   Math.round(avgAttendance  * 100) / 100,
    avgHomework: 0,
    riskDistribution: { low: riskDist.low, medium: riskDist.medium, high: riskDist.high },
    subjectAverages,
    studentAnalytics: []   // not loaded system-wide (too large); use per-student endpoint
  };
};

module.exports = { calculateStudentAnalytics, calculateSystemAnalytics };
