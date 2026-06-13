const Lesson = require('../models/Lesson');
const Student = require('../models/Student');
const Message = require('../models/Message');
const { calculateStudentAnalytics } = require('./analyticsService');
const { createNotification } = require('./notificationService');

const TEACHERS = [
  { name: 'Dr. Kamoliddin Nazarov', subjects: ['Mathematics', 'Algorithms', 'Programming'] },
  { name: 'Prof. Malika Umarova', subjects: ['Physics', 'English', 'Databases'] },
  { name: 'Dr. Zafar Toshmatov', subjects: ['Programming', 'Databases', 'Algorithms'] }
];

const TIME_SLOTS = ['09:00', '11:00', '13:00', '15:00', '17:00'];

const timeToMinutes = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const addMinutesToTime = (time, mins) => {
  const total = timeToMinutes(time) + mins;
  return `${Math.floor(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}`;
};

const timesOverlap = (s1, e1, s2, e2) =>
  timeToMinutes(s1) < timeToMinutes(e2) && timeToMinutes(e1) > timeToMinutes(s2);

const isWeekday = (date) => { const d = date.getDay(); return d >= 1 && d <= 5; };

const dayBounds = (date) => ({
  start: new Date(new Date(date).setHours(0, 0, 0, 0)),
  end: new Date(new Date(date).setHours(23, 59, 59, 999))
});

const findAvailableSlot = async (teacherName, fromDate, duration = 90) => {
  const candidate = new Date(fromDate);
  for (let d = 0; d < 14; d++) {
    if (!isWeekday(candidate)) { candidate.setDate(candidate.getDate() + 1); continue; }
    const { start, end } = dayBounds(candidate);
    const existing = await Lesson.find({ teacherName, date: { $gte: start, $lte: end }, status: { $ne: 'cancelled' } });
    for (const slot of TIME_SLOTS) {
      const slotEnd = addMinutesToTime(slot, duration);
      const conflict = existing.some(l => timesOverlap(slot, slotEnd, l.startTime, l.endTime));
      if (!conflict) return { date: new Date(candidate), startTime: slot, endTime: slotEnd };
    }
    candidate.setDate(candidate.getDate() + 1);
  }
  return null;
};

const getWeakestSubject = (subjectGrades) => {
  const entries = Object.entries(subjectGrades || {});
  if (!entries.length) return 'Mathematics';
  return entries.reduce((a, b) => a[1].avg < b[1].avg ? a : b)[0];
};

const getTeacherForSubject = (subject, assignedTeacher) => {
  const assigned = TEACHERS.find(t => t.name === assignedTeacher && t.subjects.includes(subject));
  if (assigned) return assigned.name;
  const capable = TEACHERS.find(t => t.subjects.includes(subject));
  return capable ? capable.name : TEACHERS[0].name;
};

const createLessonNotificationAndMessage = async (student, lesson) => {
  const dateStr = new Date(lesson.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  // Notification for all staff
  await createNotification({
    type: 'lesson_scheduled',
    title: 'Extra Lesson Scheduled',
    body: `Extra lesson for ${student.firstName} ${student.lastName} on ${dateStr} at ${lesson.startTime} — ${lesson.subject} with ${lesson.teacherName}`,
    metadata: { lessonId: lesson._id, studentId: student._id, studentName: `${student.firstName} ${student.lastName}` }
  });

  // Message to student record
  await Message.create({
    fromName: lesson.teacherName,
    fromRole: 'teacher',
    toStudent: student._id,
    type: 'lesson_alert',
    subject: `Extra Lesson Scheduled — ${lesson.subject}`,
    body: `Dear ${student.firstName},\n\nAn extra support lesson has been arranged for you:\n\n📅 Date: ${dateStr}\n🕐 Time: ${lesson.startTime} – ${lesson.endTime}\n📚 Subject: ${lesson.subject}\n👨‍🏫 Teacher: ${lesson.teacherName}\n📝 Topic: ${lesson.topic}\n\nPlease ensure you attend. This session is designed to support your academic progress.\n\nBest regards,\n${lesson.teacherName}`
  });
};

const scheduleLesson = async (student, options = {}) => {
  const { subject: forceSubject, teacherName: forceTeacher, fromDate = new Date(), isAutoScheduled = true } = options;

  let subject = forceSubject;
  let teacherName = forceTeacher;

  if (!subject) {
    const analytics = await calculateStudentAnalytics(student._id);
    subject = getWeakestSubject(analytics.subjectGrades);
  }
  if (!teacherName) teacherName = getTeacherForSubject(subject, student.assignedTeacher);

  const slot = await findAvailableSlot(teacherName, fromDate);
  if (!slot) return null;

  const lesson = await Lesson.create({
    student: student._id,
    studentName: `${student.firstName} ${student.lastName}`,
    teacherName,
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: 90,
    subject,
    topic: `Extra Support — ${subject}`,
    isAutoScheduled,
    status: 'scheduled'
  });

  await createLessonNotificationAndMessage(student, lesson);
  return lesson;
};

const autoScheduleAllRiskStudents = async () => {
  const riskStudents = await Student.find({ isActive: true, status: { $in: ['risk', 'needs_attention'] } });
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const results = [];
  for (const student of riskStudents) {
    const existing = await Lesson.findOne({ student: student._id, date: { $gte: tomorrow }, status: 'scheduled' });
    if (!existing) {
      const lesson = await scheduleLesson(student, { fromDate: tomorrow });
      if (lesson) results.push(lesson);
    }
  }
  return results;
};

module.exports = { autoScheduleAllRiskStudents, scheduleLesson, findAvailableSlot, TEACHERS };
