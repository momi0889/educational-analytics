const Attendance = require('../models/Attendance');

const getAttendance = async (req, res, next) => {
  try {
    const { studentId, subject, startDate, endDate, status } = req.query;
    const query = {};

    if (studentId) query.student = studentId;
    if (subject) query.subject = subject;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const records = await Attendance.find(query)
      .populate('student', 'firstName lastName studentId group')
      .sort({ date: -1 });

    res.json({ success: true, total: records.length, data: records });
  } catch (err) {
    next(err);
  }
};

const markAttendance = async (req, res, next) => {
  try {
    const { student, date, subject, status, notes } = req.body;

    if (!student || !date || !subject || !status) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const record = await Attendance.findOneAndUpdate(
      { student, date: new Date(date), subject },
      { status, notes },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).populate('student', 'firstName lastName studentId');

    res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

const bulkMarkAttendance = async (req, res, next) => {
  try {
    const { records } = req.body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'Records array required' });
    }

    const ops = records.map((r) => ({
      updateOne: {
        filter: { student: r.student, date: new Date(r.date), subject: r.subject },
        update: { $set: { status: r.status, notes: r.notes } },
        upsert: true
      }
    }));

    const result = await Attendance.bulkWrite(ops);

    res.json({
      success: true,
      message: `${result.upsertedCount + result.modifiedCount} attendance records updated`
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAttendance, markAttendance, bulkMarkAttendance };
