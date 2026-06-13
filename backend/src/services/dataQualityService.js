const Student = require('../models/Student');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');

const runDataQualityCheck = async () => {
  const [students, grades, attendance] = await Promise.all([
    Student.find({ isActive: true }),
    Grade.find({}),
    Attendance.find({})
  ]);

  const issues = [];
  let fixedCount = 0;

  // Check 1: Students with no grades
  const studentIdsWithGrades = new Set(grades.map(g => String(g.student)));
  const noGrades = students.filter(s => !studentIdsWithGrades.has(String(s._id)));
  if (noGrades.length > 0) {
    issues.push(`${noGrades.length} students have no grade records.`);
  }

  // Check 2: Students with no attendance
  const studentIdsWithAtt = new Set(attendance.map(a => String(a.student)));
  const noAtt = students.filter(s => !studentIdsWithAtt.has(String(s._id)));
  if (noAtt.length > 0) {
    issues.push(`${noAtt.length} students have no attendance records.`);
  }

  // Check 3: Students missing teacher assignment
  const noTeacher = students.filter(s => !s.assignedTeacher);
  if (noTeacher.length > 0) {
    const teacherNames = ['Dr. Kamoliddin Nazarov', 'Prof. Malika Umarova', 'Dr. Zafar Toshmatov'];
    await Promise.all(noTeacher.map((s, i) =>
      Student.findByIdAndUpdate(s._id, { assignedTeacher: teacherNames[i % teacherNames.length] })
    ));
    fixedCount += noTeacher.length;
    issues.push(`${noTeacher.length} students had no teacher — auto-assigned.`);
  }

  // Check 4: Students missing status
  const noStatus = students.filter(s => !s.status);
  if (noStatus.length > 0) {
    await Promise.all(noStatus.map(s => Student.findByIdAndUpdate(s._id, { status: 'stable' })));
    fixedCount += noStatus.length;
  }

  // Check 5: Scores out of valid range
  const invalidGrades = grades.filter(g => g.score < 0 || g.score > 100);
  if (invalidGrades.length > 0) {
    await Promise.all(invalidGrades.map(g =>
      Grade.findByIdAndUpdate(g._id, { score: Math.max(0, Math.min(100, g.score)) })
    ));
    fixedCount += invalidGrades.length;
    issues.push(`${invalidGrades.length} grades had invalid scores — normalized.`);
  }

  // Completeness metrics
  const totalStudents = students.length;
  const withGrades = studentIdsWithGrades.size;
  const withAtt = studentIdsWithAtt.size;
  const withTeacher = students.filter(s => s.assignedTeacher).length;
  const withStatus = students.filter(s => s.status).length;

  const completeness = totalStudents > 0
    ? Math.round(((withGrades + withAtt + withTeacher + withStatus) / (totalStudents * 4)) * 100)
    : 0;

  return {
    completeness,
    totalRecords: {
      students: totalStudents,
      grades: grades.length,
      attendance: attendance.length
    },
    checks: {
      studentsWithGrades: withGrades,
      studentsWithAttendance: withAtt,
      studentsWithTeacher: withTeacher + (noTeacher.length > 0 ? noTeacher.length : 0),
      studentsWithStatus: withStatus
    },
    issues,
    fixedCount,
    generatedAt: new Date().toISOString()
  };
};

module.exports = { runDataQualityCheck };
