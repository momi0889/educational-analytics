const Lesson = require('../models/Lesson');
const Student = require('../models/Student');
const { autoScheduleAllRiskStudents, scheduleLesson } = require('../services/schedulerService');
const { createNotification } = require('../services/notificationService');

const getLessons = async (req, res, next) => {
  try {
    const { studentId, teacherName, status, startDate, endDate } = req.query;
    const query = {};

    if (studentId) query.student = studentId;
    if (teacherName) query.teacherName = teacherName;
    if (status) query.status = status;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const lessons = await Lesson.find(query)
      .populate('student', 'firstName lastName studentId group')
      .sort({ date: 1, startTime: 1 });

    res.json({ success: true, total: lessons.length, data: lessons });
  } catch (err) { next(err); }
};

const getLessonsForWeek = async (req, res, next) => {
  try {
    const { date } = req.query;
    const base = date ? new Date(date) : new Date();

    // Find Monday of the week
    const day = base.getDay();
    const diff = base.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(base.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const lessons = await Lesson.find({
      date: { $gte: monday, $lte: sunday }
    })
      .populate('student', 'firstName lastName studentId group status')
      .sort({ date: 1, startTime: 1 });

    res.json({ success: true, weekStart: monday, weekEnd: sunday, data: lessons });
  } catch (err) { next(err); }
};

const createLesson = async (req, res, next) => {
  try {
    const { student, teacherName, date, startTime, endTime, subject, topic, notes } = req.body;

    if (!student || !teacherName || !date || !startTime || !endTime || !subject) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    // Conflict check
    const conflict = await Lesson.findOne({
      teacherName,
      date: { $gte: new Date(new Date(date).setHours(0,0,0,0)), $lte: new Date(new Date(date).setHours(23,59,59,999)) },
      status: { $ne: 'cancelled' },
      $or: [
        { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
      ]
    });

    if (conflict) {
      return res.status(409).json({ success: false, message: `Teacher ${teacherName} has a conflicting lesson at that time.` });
    }

    const studentDoc = await Student.findById(student);
    const lesson = await Lesson.create({
      student,
      studentName: studentDoc ? `${studentDoc.firstName} ${studentDoc.lastName}` : '',
      teacherName,
      date: new Date(date),
      startTime,
      endTime,
      subject,
      topic: topic || `Extra Support — ${subject}`,
      notes,
      duration: 90
    });

    await lesson.populate('student', 'firstName lastName studentId');

    // Send notification to the assigned teacher
    await createNotification({
      type: 'lesson_scheduled',
      title: `New Extra Lesson — ${teacherName}`,
      body: `Extra lesson scheduled for ${lesson.studentName} on ${new Date(date).toDateString()} at ${startTime}. Subject: ${subject}.`,
      metadata: { teacherName, studentName: lesson.studentName, date, startTime, subject }
    }).catch(() => {}); // don't fail if notification fails

    res.status(201).json({ success: true, data: lesson });
  } catch (err) { next(err); }
};

const updateLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('student', 'firstName lastName studentId');
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, data: lesson });
  } catch (err) { next(err); }
};

const deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findByIdAndDelete(req.params.id);
    if (!lesson) return res.status(404).json({ success: false, message: 'Lesson not found' });
    res.json({ success: true, message: 'Lesson deleted' });
  } catch (err) { next(err); }
};

const autoSchedule = async (req, res, next) => {
  try {
    const lessons = await autoScheduleAllRiskStudents();
    res.json({
      success: true,
      message: `${lessons.length} extra lessons auto-scheduled for at-risk students.`,
      data: lessons
    });
  } catch (err) { next(err); }
};

const scheduleSingle = async (req, res, next) => {
  try {
    const { studentId, subject, teacherName } = req.body;
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

    const lesson = await scheduleLesson(student, { subject, teacherName });
    if (!lesson) return res.status(400).json({ success: false, message: 'No available slots found in the next 14 days.' });

    res.status(201).json({ success: true, data: lesson });
  } catch (err) { next(err); }
};

module.exports = { getLessons, getLessonsForWeek, createLesson, updateLesson, deleteLesson, autoSchedule, scheduleSingle };
