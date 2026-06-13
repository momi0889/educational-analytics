const Student = require('../models/Student');
const { calculateStudentAnalytics } = require('./analyticsService');
const { forecastStudent } = require('./forecastingService');

const RECOMMENDATION_POOL = {
  low_grade: 'Schedule immediate one-on-one tutoring sessions to address knowledge gaps.',
  poor_attendance: 'Contact student and parents — attendance rate is critically low.',
  declining: 'Enrol student in mentorship programme; review current learning strategy.',
  needs_extra: 'Assign mandatory extra lesson for targeted subject improvement.',
  peer_tutor: 'Pair with a high-performing peer for collaborative study sessions.',
  counselling: 'Refer for academic counselling to identify underlying challenges.',
  goal_setting: 'Work with student to define short-term SMART academic goals.',
  parent_meeting: 'Arrange parent-teacher meeting to discuss progress and intervention plan.',
  assessment_review: 'Review assessment methods — student may benefit from alternative formats.',
  subject_focus: (subject) => `Intensive focus required on ${subject} — schedule targeted practice.`
};

const determineStatus = (performanceIndex, gradeSlope, attendanceRate) => {
  if (performanceIndex < 45 || attendanceRate < 45) return 'risk';
  if (performanceIndex < 55 || (gradeSlope < -0.5 && performanceIndex < 65)) return 'needs_attention';
  if (gradeSlope < -0.4 && performanceIndex < 78) return 'declined';
  if (gradeSlope > 0.4 || performanceIndex >= 78) return 'improved';
  return 'stable';
};

const buildRecommendations = (analytics, forecast) => {
  const recs = [];

  if (analytics.avgGrade < 50) recs.push(RECOMMENDATION_POOL.low_grade);
  if (analytics.attendanceRate < 60) recs.push(RECOMMENDATION_POOL.poor_attendance);
  if (forecast.gradeTrend === 'declining') recs.push(RECOMMENDATION_POOL.declining);
  if (analytics.performanceIndex < 60) recs.push(RECOMMENDATION_POOL.needs_extra);
  if (analytics.performanceIndex < 55) recs.push(RECOMMENDATION_POOL.counselling);
  if (analytics.performanceIndex < 65 && analytics.performanceIndex >= 55) recs.push(RECOMMENDATION_POOL.peer_tutor);
  if (forecast.gradeTrend === 'declining' || analytics.avgGrade < 55) recs.push(RECOMMENDATION_POOL.parent_meeting);

  // Find weakest subject
  const subjects = Object.entries(analytics.subjectGrades || {});
  if (subjects.length > 0) {
    const weakest = subjects.reduce((a, b) => a[1].avg < b[1].avg ? a : b);
    if (weakest[1].avg < 65) {
      recs.push(RECOMMENDATION_POOL.subject_focus(weakest[0]));
    }
  }

  return [...new Set(recs)].slice(0, 4); // max 4 unique recommendations
};

const updateStudentStatus = async (student) => {
  try {
    const [analytics, forecast] = await Promise.all([
      calculateStudentAnalytics(student._id),
      forecastStudent(student._id)
    ]);

    const status = determineStatus(
      analytics.performanceIndex,
      forecast.gradeSlope,
      analytics.attendanceRate
    );

    const recommendations = buildRecommendations(analytics, forecast);

    await Student.findByIdAndUpdate(student._id, {
      status,
      recommendations,
      lastUpdated: new Date()
    });

    return { studentId: String(student._id), status, recommendations };
  } catch {
    return null;
  }
};

const updateAllStudentStatuses = async () => {
  const students = await Student.find({ isActive: true });
  const results = await Promise.all(students.map(updateStudentStatus));
  return results.filter(Boolean);
};

module.exports = { updateAllStudentStatuses, updateStudentStatus, determineStatus, buildRecommendations };
