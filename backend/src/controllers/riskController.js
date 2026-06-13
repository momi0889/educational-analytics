const Student = require('../models/Student');
const { calculateStudentAnalytics } = require('../services/analyticsService');
const { forecastStudent } = require('../services/forecastingService');

// Risk students — paginated 50 at a time, analytics computed only for returned batch
const getRiskStudents = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    const filter = { isActive: true };
    filter.status = status ? status : { $in: ['risk', 'needs_attention', 'declined'] };

    const lim  = Math.min(parseInt(limit), 50);
    const skip = (parseInt(page) - 1) * lim;

    const [total, students] = await Promise.all([
      Student.countDocuments(filter),
      Student.find(filter)
        .sort({ status: 1, lastUpdated: -1 })
        .skip(skip)
        .limit(lim)
        .select('_id studentId firstName lastName fullName email group year major status assignedTeacher recommendations lastUpdated')
    ]);

    // Compute analytics + forecast for this batch only (max 50 concurrent queries)
    const detailed = await Promise.all(
      students.map(async (s) => {
        const [analytics, forecast] = await Promise.all([
          calculateStudentAnalytics(s._id),
          forecastStudent(s._id)
        ]);
        return { student: s.toJSON(), analytics, forecast };
      })
    );

    res.json({ success: true, total, page: parseInt(page), limit: lim, data: detailed });
  } catch (err) { next(err); }
};

// All students with status — paginated
const getAllStudentsWithStatus = async (req, res, next) => {
  try {
    const { page = 1, limit = 100 } = req.query;
    const lim  = Math.min(parseInt(limit), 200);
    const skip = (parseInt(page) - 1) * lim;

    const [total, students] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Student.find({ isActive: true })
        .sort({ status: 1, lastName: 1 })
        .skip(skip)
        .limit(lim)
        .select('studentId firstName lastName group year major status assignedTeacher lastUpdated')
    ]);

    res.json({ success: true, total, page: parseInt(page), limit: lim, data: students });
  } catch (err) { next(err); }
};

// Fast summary via aggregation
const getStatusSummary = async (_req, res, next) => {
  try {
    const [total, agg] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Student.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ])
    ]);

    const summary = { risk: 0, needs_attention: 0, declined: 0, improved: 0, stable: 0 };
    agg.forEach(({ _id, count }) => { if (_id in summary) summary[_id] = count; });
    res.json({ success: true, total, data: summary });
  } catch (err) { next(err); }
};

// Refresh up to 100 at-risk students only (not all 10,000)
const refreshStatuses = async (req, res, next) => {
  try {
    const { updateStudentStatus } = require('../services/riskService');
    const students = await Student.find(
      { isActive: true, status: { $in: ['risk', 'needs_attention', 'declined'] } },
      '_id'
    ).limit(100);

    const results = await Promise.all(students.map(s => updateStudentStatus(s)));
    const filtered = results.filter(Boolean);
    const summary = filtered.reduce((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    res.json({ success: true, message: `Updated ${filtered.length} students.`, summary });
  } catch (err) { next(err); }
};

const resolveStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.studentId,
      { status: 'stable', recommendations: [], lastUpdated: new Date() },
      { new: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) { next(err); }
};

module.exports = { getRiskStudents, getAllStudentsWithStatus, refreshStatuses, resolveStudent, getStatusSummary };
