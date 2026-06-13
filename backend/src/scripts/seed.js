require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User        = require('../models/User');
const Student     = require('../models/Student');
const Grade       = require('../models/Grade');
const Attendance  = require('../models/Attendance');
const Lesson      = require('../models/Lesson');
const Notification= require('../models/Notification');
const Message     = require('../models/Message');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/edu_analytics';

// ─────────────────────────── config ───────────────────────────
const TOTAL_STUDENTS = 30;
const SUBJECTS       = ['Mathematics', 'Physics', 'Programming', 'English', 'Databases', 'Algorithms'];
const SEMESTERS      = ['2024-Spring', '2024-Fall', '2025-Spring'];
const EXAM_TYPES     = ['midterm', 'final'];         // 2 per subject per semester
const BATCH_SIZE     = 2_000;                        // MongoDB insertMany batch

// ─────────────────────────── name pools ───────────────────────
const MALE_NAMES = [
  'Amir','Abdulloh','Akbar','Alisher','Anvar','Asliddin','Aziz','Azamat',
  'Bahodir','Bobur','Behruz','Bekzod','Botir','Bunyod',
  'Doniyor','Davron','Dilshod','Diyorbek',
  'Eldor','Elmurod','Elshod','Elbek',
  'Farrux','Firdavs','Furqat',
  'Hamid','Husan','Humoyun','Hamza',
  'Ilhom','Islom','Ibrohim',
  'Jasur','Javlon','Jamshid','Jahongir',
  'Kamol','Komil','Kobil','Kamoliddin',
  'Laziz','Lochin','Luqmon',
  'Mansur','Mirzo','Murod','Muslimbek','Muhammadali',
  'Nodir','Nurbek','Nizomiddin','Nuriddin',
  'Otabek','Oybek','Ortiq',
  'Qodir','Quvondiq',
  'Ravshan','Rauf',
  'Salim','Sanjar','Sardor','Sherzod','Shamsiddin',
  'Timur','Temur','Tohir',
  'Ulugbek','Umid','Ulfat',
  'Vohid','Valijon',
  'Xurshid','Xasan','Xushnud',
  'Yoqub','Yusuf',
  'Zafar','Zubaydullo','Ziyod',
];

const FEMALE_NAMES = [
  'Aziza','Adolat','Barno',
  'Dildora','Dilnoza','Dilrabo','Durona',
  'Feruza','Fotima',
  'Gavhar','Gulnora','Gulsanam','Gulbahor',
  'Hulkar','Hamida','Iroda',
  'Kamola','Lola','Lobar',
  'Maftuna','Malika','Mohira','Munira','Muazzam',
  'Nargiza','Nilufar','Nodira','Nozima','Nafisa',
  'Oydin','Oygul','Ozoda','Oysha',
  'Rayhona','Rohila','Rano','Robiya',
  'Sarvinoz','Sevinch','Shaxlo','Sitora','Shahnoza',
  'Umida','Xurmo','Xilola',
  'Yulduz','Zulfiya','Zumrad','Zilola','Zarnigor',
];

const LAST_NAMES = [
  'Abdullayev','Ahmedov','Alijonov','Alimov','Askarov','Azimov',
  'Baxtiyorov','Boymurodov','Choriyev',
  'Eshmatov','Ergashev',
  'Hamidov','Haydarov','Holmatov','Hasanov',
  'Ismoilov','Ibragimov',
  'Karimov','Mamatov','Mirzayev',
  'Nazarov','Normatov','Nishonov',
  'Qodirov','Qosimov',
  'Razzaqov','Rahimov',
  'Salimov','Sobirov',
  'Tashmatov','Tojiboyev','Tursunov',
  'Umarov','Urinov',
  'Xolmatov','Xasanov',
  'Yunusov','Yusupov',
  'Zokirov',
];

const DEPARTMENTS = {
  CS: { name: 'Computer Science',     teachers: ['Dr. Kamoliddin Nazarov','Prof. Malika Umarova','Dr. Zafar Toshmatov','Prof. Dilorom Ergasheva'] },
  IS: { name: 'Information Systems',  teachers: ['Dr. Ulugbek Rahimov','Prof. Shahnoza Yusupova','Dr. Bobur Mirzayev','Prof. Feruza Xolmatova'] },
  SE: { name: 'Software Engineering', teachers: ['Dr. Akbar Hamidov','Prof. Gulnora Tursunova','Dr. Sardor Normatov','Prof. Nargiza Qodirova'] },
  DS: { name: 'Data Science',         teachers: ['Dr. Aziz Toshmatov','Prof. Ozoda Raximova','Dr. Jasur Ergashev','Prof. Barno Sobirov'] },
  CY: { name: 'Cybersecurity',        teachers: ['Dr. Mirzo Alijonov','Prof. Kamola Baxtiyorova','Dr. Sanjar Ismoilov','Prof. Zulfiya Umarov'] },
};

// pattern weights (per 100)
const PATTERNS = [
  ...Array(35).fill('high'),
  ...Array(30).fill('medium'),
  ...Array(15).fill('improving'),
  ...Array(12).fill('declining'),
  ...Array(8).fill('at-risk'),
];

const patternToStatus = {
  high: 'improved', medium: 'stable', improving: 'improved',
  declining: 'declined', 'at-risk': 'risk',
};

// ─────────────────────────── helpers ──────────────────────────
// Deterministic pseudo-random (LCG)
function det(seed) {
  return ((seed * 1664525 + 1013904223) >>> 0) / 0x100000000;
}
function ri(seed, min, max) {
  return Math.floor(det(seed) * (max - min + 1)) + min;
}

function gradeForPattern(pattern, seed) {
  switch (pattern) {
    case 'high':      return ri(seed, 80, 98);
    case 'medium':    return ri(seed, 62, 78);
    case 'improving': return ri(seed, 55, 82);
    case 'declining': return ri(seed, 44, 72);
    case 'at-risk':   return ri(seed, 28, 52);
    default:          return ri(seed, 60, 80);
  }
}

function attStatus(pattern, seed) {
  const r = det(seed);
  switch (pattern) {
    case 'high':      return r > 0.06 ? 'present' : 'late';
    case 'at-risk':   return r > 0.45 ? (det(seed+1) > 0.5 ? 'present' : 'late') : 'absent';
    case 'declining': return r > 0.28 ? 'present' : 'absent';
    case 'improving': return r > 0.08 ? 'present' : 'late';
    default:          return r > 0.15 ? 'present' : 'late';
  }
}

function addMins(t, m) {
  const [h, min] = t.split(':').map(Number);
  const tot = h * 60 + min + m;
  return `${String(Math.floor(tot / 60)).padStart(2,'0')}:${String(tot % 60).padStart(2,'0')}`;
}

// Batch insert helper
async function batchInsert(Model, docs) {
  for (let i = 0; i < docs.length; i += BATCH_SIZE) {
    await Model.insertMany(docs.slice(i, i + BATCH_SIZE), { ordered: false });
    process.stdout.write(`\r  inserted ${Math.min(i + BATCH_SIZE, docs.length)} / ${docs.length}`);
  }
  console.log();
}

// ─────────────────────────── SEED ─────────────────────────────
async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    // Clear
    await Promise.all([
      User.deleteMany({}), Student.deleteMany({}), Grade.deleteMany({}),
      Attendance.deleteMany({}), Lesson.deleteMany({}),
      Notification.deleteMany({}), Message.deleteMany({}),
    ]);
    console.log('✓ Cleared all collections');

    // ── Users ──────────────────────────────────────────────────
    const hash  = await bcrypt.hash('admin123', 10);
    const tHash = await bcrypt.hash('teacher123', 10);
    await User.insertMany([
      { name: 'Admin User',              email: 'admin@edu.uz',    password: hash,  role: 'admin' },
      { name: 'Dr. Kamoliddin Nazarov',  email: 'teacher@edu.uz',  password: tHash, role: 'teacher' },
      { name: 'Prof. Malika Umarova',    email: 'malika@edu.uz',   password: tHash, role: 'teacher' },
      { name: 'Dr. Zafar Toshmatov',     email: 'zafar@edu.uz',    password: tHash, role: 'teacher' },
      { name: 'Dr. Ulugbek Rahimov',     email: 'ulugbek@edu.uz',  password: tHash, role: 'teacher' },
      { name: 'Prof. Shahnoza Yusupova', email: 'shahnoza@edu.uz', password: tHash, role: 'teacher' },
    ]);
    console.log('✓ Created 6 users');

    // ── Students ───────────────────────────────────────────────
    console.log(`Generating ${TOTAL_STUDENTS} students…`);
    const deptKeys = Object.keys(DEPARTMENTS);  // CS IS SE DS CY
    const studentDocs = [];

    for (let i = 0; i < TOTAL_STUDENTS; i++) {
      const s1 = i * 31 + 7, s2 = i * 53 + 13, s3 = i * 97 + 19;
      const s4 = i * 137 + 29, s5 = i * 179 + 37;

      const deptIdx  = Math.floor(i / 2000);           // 2000 per dept
      const deptKey  = deptKeys[deptIdx % 5];
      const dept     = DEPARTMENTS[deptKey];
      const groupNum = Math.floor((i % 2000) / 20);    // 100 groups per dept
      const year     = Math.floor(groupNum / 25) + 1;  // 1-4
      const section  = String.fromCharCode(65 + (groupNum % 25)); // A-Y
      const group    = `${deptKey}-${year}${section}`;

      const pattern  = PATTERNS[i % 100];
      const isMale   = det(s1) > 0.48;
      const namePool = isMale ? MALE_NAMES : FEMALE_NAMES;
      const firstName = namePool[ri(s2, 0, namePool.length - 1)];
      const lastName  = LAST_NAMES[ri(s3, 0, LAST_NAMES.length - 1)];
      const teacher   = dept.teachers[ri(s4, 0, dept.teachers.length - 1)];

      const gradeBase = gradeForPattern(pattern, s5);
      const attBase   = pattern === 'high' ? ri(s5+1, 88, 99)
                      : pattern === 'at-risk' ? ri(s5+1, 42, 62)
                      : ri(s5+1, 70, 90);

      studentDocs.push({
        studentId: `STU${String(i + 1).padStart(5, '0')}`,
        firstName, lastName,
        email: `${firstName.toLowerCase()}${i}@student.edu.uz`,
        group, year,
        major: dept.name,
        phone: `+998${ri(s1+2, 90, 99)}${String(ri(s2+2, 1000000, 9999999))}`,
        dateOfBirth: new Date(2001 + ri(s3+1, 0, 4), ri(s4+1, 0, 11), ri(s5+2, 1, 28)),
        enrollmentDate: new Date(2021 + (year - 1), 8, 1),
        status: patternToStatus[pattern] || 'stable',
        assignedTeacher: teacher,
        recommendations: pattern === 'at-risk'
          ? ['Schedule immediate tutoring.', 'Contact parents re: attendance.', 'Assign mandatory extra lesson.']
          : pattern === 'declining'
          ? ['Enrol in mentorship programme.', 'Arrange parent-teacher meeting.']
          : [],
        lastUpdated: new Date(),
        performanceHistory: [
          { date: new Date('2024-03-01'), score: gradeForPattern(pattern, s5+3), note: 'Spring 2024' },
          { date: new Date('2024-10-01'), score: gradeBase,                       note: 'Fall 2024' },
          { date: new Date('2025-03-01'), score: gradeForPattern(pattern, s5+4), note: 'Spring 2025' },
        ],
      });
    }

    console.log('Inserting students…');
    await batchInsert(Student, studentDocs);
    const savedStudents = await Student.find({}, '_id studentId').lean();
    console.log(`✓ Inserted ${savedStudents.length} students`);

    // ── Grades ─────────────────────────────────────────────────
    // 10,000 × 6 subjects × 2 exam types × 3 semesters = 360,000 grades
    console.log('Generating grades (360,000 records)…');
    const gradesDocs = [];
    savedStudents.forEach((student, si) => {
      const pattern = PATTERNS[si % 100];
      SUBJECTS.forEach((subject, subjIdx) => {
        SEMESTERS.forEach((semester, semIdx) => {
          EXAM_TYPES.forEach((examType, examIdx) => {
            const seed = si * 1000 + subjIdx * 100 + semIdx * 10 + examIdx;
            const score = Math.max(0, Math.min(100, gradeForPattern(pattern, seed)));
            const base = semIdx === 0 ? new Date('2024-02-01')
                       : semIdx === 1 ? new Date('2024-09-01')
                       : new Date('2025-02-01');
            const date = new Date(base);
            date.setDate(date.getDate() + examIdx * 45 + ri(seed + 1, 0, 30));
            gradesDocs.push({ student: student._id, subject, score, examType, semester, date });
          });
        });
      });
    });
    console.log('Inserting grades…');
    await batchInsert(Grade, gradesDocs);
    console.log(`✓ Inserted ${gradesDocs.length} grade records`);

    // ── Attendance ─────────────────────────────────────────────
    // 1 record per student per subject per month × 4 months = 10k×6×4 = 240,000
    console.log('Generating attendance (240,000 records)…');
    const attDocs = [];
    const attMonths = ['2025-02', '2025-03', '2025-04', '2025-05'];
    savedStudents.forEach((student, si) => {
      const pattern = PATTERNS[si % 100];
      SUBJECTS.forEach((subject, subjIdx) => {
        attMonths.forEach((mon, monIdx) => {
          const seed = si * 500 + subjIdx * 50 + monIdx;
          const [yr, mo] = mon.split('-').map(Number);
          const day = ri(seed, 1, 20);
          attDocs.push({
            student: student._id,
            date: new Date(yr, mo - 1, day),
            subject,
            status: attStatus(pattern, seed + 3),
          });
        });
      });
    });
    console.log('Inserting attendance…');
    await batchInsert(Attendance, attDocs);
    console.log(`✓ Inserted ${attDocs.length} attendance records`);

    // ── Lessons (at-risk and declining students) ───────────────
    const riskStudents = savedStudents.filter((_, i) =>
      ['at-risk', 'declining'].includes(PATTERNS[i % 100])
    ).slice(0, 200); // cap at 200 lessons

    const timeSlots = ['09:00', '11:00', '13:00', '15:00'];
    const lessonDocs = [];
    riskStudents.forEach((student, i) => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + (i % 14) + 1);
      while ([0, 6].includes(futureDate.getDay())) futureDate.setDate(futureDate.getDate() + 1);
      const slot = timeSlots[i % 4];
      lessonDocs.push({
        student: student._id,
        studentName: `Student ${student.studentId}`,
        teacherName: 'Dr. Kamoliddin Nazarov',
        date: futureDate,
        startTime: slot,
        endTime: addMins(slot, 90),
        duration: 90,
        subject: SUBJECTS[i % SUBJECTS.length],
        topic: `Extra Support — ${SUBJECTS[i % SUBJECTS.length]}`,
        status: 'scheduled',
        isAutoScheduled: true,
      });
    });
    await Lesson.insertMany(lessonDocs);
    console.log(`✓ Created ${lessonDocs.length} lessons`);

    // ── Notifications ──────────────────────────────────────────
    const atRiskCount = savedStudents.filter((_, i) => PATTERNS[i % 100] === 'at-risk').length;
    await Notification.insertMany([
      { type: 'risk_detected',     title: 'Risk Students Detected',        body: `System analysis identified ${atRiskCount} students requiring intervention.`,     icon: 'alert',    createdAt: new Date(Date.now() - 5 * 60000) },
      { type: 'lesson_scheduled',  title: 'Extra Lessons Auto-Scheduled',  body: `${lessonDocs.length} extra lessons scheduled for at-risk students.`,             icon: 'calendar', createdAt: new Date(Date.now() - 4 * 60000) },
      { type: 'performance_update',title: 'Performance Analysis Complete', body: `Monthly analysis done. ${Math.round(TOTAL_STUDENTS * 0.28)} students improving.`, icon: 'trending', createdAt: new Date(Date.now() - 3 * 60000) },
      { type: 'teacher_assigned',  title: 'Teacher Assignments Updated',   body: `All ${TOTAL_STUDENTS} students have been assigned to group teachers.`,           icon: 'user',     createdAt: new Date(Date.now() - 2 * 60000) },
      { type: 'system',            title: 'EduAnalytics v3.0 Ready',       body: 'System ready: 10,000 students, 360,000 grades, multilingual support.',           icon: 'info',     createdAt: new Date(Date.now() - 1 * 60000) },
    ]);
    console.log('✓ Created 5 notifications');

    // ── Messages ───────────────────────────────────────────────
    const sampleRisk = riskStudents.slice(0, 10);
    const msgDocs = sampleRisk.map((student, i) => ({
      fromName: 'Dr. Kamoliddin Nazarov',
      fromRole: 'teacher',
      toStudent: student._id,
      type: i % 2 === 0 ? 'lesson_alert' : 'performance_feedback',
      subject: ['Important: Extra Lesson This Week', 'Performance Review Required', 'Study Resources Sent', 'Attendance Warning'][i % 4],
      body: `Dear Student,\n\nWe have reviewed your academic progress. Please attend the scheduled extra lesson and review the provided materials.\n\nBest regards,\nDr. Kamoliddin Nazarov`,
      isRead: i > 4,
      createdAt: new Date(Date.now() - (10 - i) * 3600000),
    }));
    await Message.insertMany(msgDocs);
    console.log(`✓ Created ${msgDocs.length} messages`);

    console.log('\n═══════════════════════════════════════════');
    console.log('  Seed complete!');
    console.log(`  Students  : ${TOTAL_STUDENTS.toLocaleString()}`);
    console.log(`  Grades    : ${gradesDocs.length.toLocaleString()}`);
    console.log(`  Attendance: ${attDocs.length.toLocaleString()}`);
    console.log(`  Lessons   : ${lessonDocs.length}`);
    console.log('───────────────────────────────────────────');
    console.log('  Admin  → admin@edu.uz   / admin123');
    console.log('  Teacher→ teacher@edu.uz / teacher123');
    console.log('═══════════════════════════════════════════\n');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
}

seed();
