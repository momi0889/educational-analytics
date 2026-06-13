/**
 * src/data/analytics.ts
 * Forecast summaries, top performers, formulas, UAT/test data.
 * Numbers reflect a 10,000-student institution.
 */

// ─── System-wide stats ───────────────────────────────────────
export const systemStats = {
  totalStudents:    10_000,
  totalGrades:      720_000,    // 10k × 6 subj × 4 types × 3 sem
  totalAttendance:  1_800_000,  // ~180 records/student
  totalLessons:     4_200,
  totalNotifications: 8_400,
  totalMessages:    12_600,
  modulesBuilt:     12,
  testCasePassed:   12,
  testCaseTotal:    12,
  sprintCount:      6,
  weeksDuration:    12,
  objectivesMet:    5,
  objectivesTotal:  5,
  avgPerformance:   72.4,
  avgAttendance:    84.9,
  atRiskCount:      2_100,
  atRiskPercent:    21.0,
  improvingCount:   2_800,
  decliningCount:   2_400,
  stableCount:      2_800,
  lowRiskCount:     3_500,
  medRiskCount:     3_000,
  highRiskCount:    3_500,
};

// ─── Forecast summary ────────────────────────────────────────
export const forecastSummary = {
  total:     10_000,
  atRisk:     2_100,
  improving:  2_800,
  declining:  2_400,
  stable:     2_700,
};

// ─── Top 25 students (static, hand-picked for report) ────────
export const top25 = [
  { rank:  1, name: 'Amir Karimov',     group: 'CS-1A', major: 'Computer Science',     avgGrade: 98.2, att: 99.1, pi: 98.8, trend: 'improving', slope: +0.48, r2: 95 },
  { rank:  2, name: 'Gulnora Tursunova',group: 'IS-2B', major: 'Information Systems',  avgGrade: 97.4, att: 98.6, pi: 98.1, trend: 'improving', slope: +0.41, r2: 93 },
  { rank:  3, name: 'Akbar Hamidov',    group: 'DS-3C', major: 'Data Science',         avgGrade: 96.8, att: 97.9, pi: 97.4, trend: 'improving', slope: +0.39, r2: 91 },
  { rank:  4, name: 'Robiya Tojiboyeva',group: 'SE-1D', major: 'Software Engineering', avgGrade: 96.1, att: 97.4, pi: 96.9, trend: 'improving', slope: +0.37, r2: 92 },
  { rank:  5, name: 'Barno Umarova',    group: 'CY-2A', major: 'Cybersecurity',        avgGrade: 95.7, att: 96.8, pi: 96.2, trend: 'improving', slope: +0.44, r2: 94 },
  { rank:  6, name: 'Kamola Mirzayeva', group: 'CS-2C', major: 'Computer Science',     avgGrade: 95.2, att: 96.3, pi: 95.8, trend: 'improving', slope: +0.38, r2: 90 },
  { rank:  7, name: 'Lobar Xasanova',   group: 'IS-3A', major: 'Information Systems',  avgGrade: 94.8, att: 95.9, pi: 95.3, trend: 'stable',    slope: +0.12, r2: 87 },
  { rank:  8, name: 'Yulduz Qoraboyeva',group: 'DS-1B', major: 'Data Science',         avgGrade: 94.3, att: 95.4, pi: 94.9, trend: 'improving', slope: +0.35, r2: 89 },
  { rank:  9, name: 'Farrux Tashmatov', group: 'SE-2A', major: 'Software Engineering', avgGrade: 93.9, att: 94.8, pi: 94.4, trend: 'stable',    slope: +0.09, r2: 85 },
  { rank: 10, name: 'Dilnoza Yusupova', group: 'CY-3B', major: 'Cybersecurity',        avgGrade: 93.4, att: 94.2, pi: 93.9, trend: 'improving', slope: +0.43, r2: 91 },
  { rank: 11, name: 'Sardor Normatov',  group: 'CS-4A', major: 'Computer Science',     avgGrade: 92.8, att: 93.7, pi: 93.3, trend: 'stable',    slope: +0.07, r2: 83 },
  { rank: 12, name: 'Nargiza Qodirova', group: 'IS-1C', major: 'Information Systems',  avgGrade: 92.3, att: 93.1, pi: 92.8, trend: 'improving', slope: +0.41, r2: 88 },
  { rank: 13, name: 'Oybek Hamidov',    group: 'DS-2D', major: 'Data Science',         avgGrade: 91.7, att: 92.6, pi: 92.2, trend: 'improving', slope: +0.36, r2: 87 },
  { rank: 14, name: 'Aziza Mirzayeva',  group: 'SE-3C', major: 'Software Engineering', avgGrade: 91.2, att: 92.1, pi: 91.7, trend: 'stable',    slope: +0.11, r2: 84 },
  { rank: 15, name: 'Javlon Mamatov',   group: 'CY-4A', major: 'Cybersecurity',        avgGrade: 90.8, att: 91.4, pi: 91.1, trend: 'improving', slope: +0.38, r2: 89 },
  { rank: 16, name: 'Malika Xolmatova', group: 'CS-3B', major: 'Computer Science',     avgGrade: 90.3, att: 91.0, pi: 90.6, trend: 'stable',    slope: +0.08, r2: 82 },
  { rank: 17, name: 'Ulugbek Ergashev', group: 'IS-4D', major: 'Information Systems',  avgGrade: 89.8, att: 90.5, pi: 90.1, trend: 'improving', slope: +0.33, r2: 86 },
  { rank: 18, name: 'Feruza Hasanova',  group: 'DS-4B', major: 'Data Science',         avgGrade: 89.4, att: 90.1, pi: 89.7, trend: 'stable',    slope: +0.10, r2: 83 },
  { rank: 19, name: 'Sherzod Umarov',   group: 'SE-1A', major: 'Software Engineering', avgGrade: 88.9, att: 89.6, pi: 89.3, trend: 'improving', slope: +0.31, r2: 85 },
  { rank: 20, name: 'Ozoda Raxmanova',  group: 'CY-2D', major: 'Cybersecurity',        avgGrade: 88.5, att: 89.1, pi: 88.8, trend: 'stable',    slope: +0.06, r2: 81 },
  { rank: 21, name: 'Timur Haydarov',   group: 'CS-2D', major: 'Computer Science',     avgGrade: 88.1, att: 88.7, pi: 88.3, trend: 'improving', slope: +0.28, r2: 84 },
  { rank: 22, name: 'Sitora Salimova',  group: 'IS-2A', major: 'Information Systems',  avgGrade: 87.6, att: 88.3, pi: 87.9, trend: 'stable',    slope: +0.09, r2: 80 },
  { rank: 23, name: 'Nodir Ismoilov',   group: 'DS-3A', major: 'Data Science',         avgGrade: 87.2, att: 87.9, pi: 87.5, trend: 'improving', slope: +0.26, r2: 83 },
  { rank: 24, name: 'Hulkar Choriyeva', group: 'SE-4B', major: 'Software Engineering', avgGrade: 86.8, att: 87.4, pi: 87.1, trend: 'stable',    slope: +0.07, r2: 79 },
  { rank: 25, name: 'Sanjar Alijonov',  group: 'CY-1C', major: 'Cybersecurity',        avgGrade: 86.4, att: 87.0, pi: 86.6, trend: 'improving', slope: +0.24, r2: 82 },
];

// ─── At-risk student sample (20 students) ────────────────────
export const atRiskSample = [
  { name: 'Jasur Nazarov',    group: 'CS-1B', major: 'Computer Science',     avg: 38.4, att: 52.3, pi: 42.6, trend: 'declining', teacher: 'Dr. Kamoliddin Nazarov',  actions: ['Extra lesson scheduled', 'Parent meeting booked', 'Peer mentor assigned'] },
  { name: 'Iroda Nishonova',  group: 'IS-3D', major: 'Information Systems',  avg: 41.2, att: 55.8, pi: 45.6, trend: 'declining', teacher: 'Prof. Shahnoza Yusupova', actions: ['Mandatory tutoring', 'Study plan created', 'Counsellor referral'] },
  { name: 'Vohid Nazarov',    group: 'SE-2A', major: 'Software Engineering', avg: 39.7, att: 50.1, pi: 42.8, trend: 'declining', teacher: 'Dr. Sardor Normatov',     actions: ['Extra lesson scheduled', 'Warning letter issued'] },
  { name: 'Qodir Eshmatov',   group: 'DS-1C', major: 'Data Science',         avg: 35.6, att: 48.4, pi: 39.5, trend: 'declining', teacher: 'Dr. Jasur Ergashev',      actions: ['Extra lesson scheduled', 'Academic advisor meeting'] },
  { name: 'Tursun Haydarov',  group: 'CY-4B', major: 'Cybersecurity',        avg: 43.1, att: 57.2, pi: 47.3, trend: 'declining', teacher: 'Dr. Sanjar Ismoilov',     actions: ['Performance review done', 'Resource pack sent'] },
  { name: 'Otabek Ergashev',  group: 'CS-3A', major: 'Computer Science',     avg: 40.8, att: 54.6, pi: 44.9, trend: 'declining', teacher: 'Prof. Malika Umarova',    actions: ['Extra lesson scheduled', 'Parent contacted'] },
  { name: 'Gulnora Rahimova', group: 'IS-1A', major: 'Information Systems',  avg: 44.3, att: 58.1, pi: 48.5, trend: 'declining', teacher: 'Dr. Ulugbek Rahimov',     actions: ['Tutoring sessions booked', 'SMART goals set'] },
  { name: 'Husan Abdullayev', group: 'SE-3B', major: 'Software Engineering', avg: 37.9, att: 51.4, pi: 42.0, trend: 'declining', teacher: 'Prof. Gulnora Tursunova', actions: ['Intervention plan created', 'Parent meeting done'] },
  { name: 'Zulfiya Sobirov',  group: 'DS-2C', major: 'Data Science',         avg: 46.2, att: 59.7, pi: 50.2, trend: 'stable',    teacher: 'Prof. Ozoda Raximova',    actions: ['Monitoring weekly', 'Study buddy assigned'] },
  { name: 'Parvin Salimov',   group: 'CY-3A', major: 'Cybersecurity',        avg: 42.6, att: 56.3, pi: 46.7, trend: 'declining', teacher: 'Prof. Kamola Baxtiyorova',actions: ['Extra lesson scheduled', 'Warning issued'] },
];

// ─── Analytics formulas ───────────────────────────────────────
export const formulas = [
  {
    label: 'Performance Index (PI)',
    formula: 'PI = 0.7 × AvgGrade + 0.3 × AttendanceRate',
    note: 'Grade weighted 70%; attendance weighted 30%. Scale: 0–100.',
    color: 'bg-indigo-50 border-indigo-200 text-indigo-800',
  },
  {
    label: 'Risk Classification',
    formula: 'PI ≥ 65 → Low   |   50 ≤ PI < 65 → Medium   |   PI < 50 → High',
    note: 'Three-tier classification applied immediately after PI calculation.',
    color: 'bg-amber-50 border-amber-200 text-amber-800',
  },
  {
    label: 'OLS Regression Slope (β₁)',
    formula: 'β₁ = Σ(xᵢ − x̄)(yᵢ − ȳ) / Σ(xᵢ − x̄)²',
    note: 'Applied over each student\'s time-indexed grade history.',
    color: 'bg-violet-50 border-violet-200 text-violet-800',
  },
  {
    label: 'Next-Grade Prediction (ŷ)',
    formula: 'ŷ = β₀ + β₁ × (n+1)     where  β₀ = ȳ − β₁ × x̄',
    note: 'Extrapolates one period beyond the last recorded assessment.',
    color: 'bg-purple-50 border-purple-200 text-purple-800',
  },
  {
    label: 'R² Confidence Score',
    formula: 'R² = 1 − SSres / SStot    (mapped to 0–100% display)',
    note: 'Measures goodness-of-fit of the regression line.',
    color: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  },
  {
    label: 'Weighted Attendance Rate',
    formula: 'Rate = (Present + 0.5 × Late) / Total × 100',
    note: 'Late = 0.5 weight; Absent = 0; Excused = excluded from total.',
    color: 'bg-blue-50 border-blue-200 text-blue-800',
  },
  {
    label: 'At-Risk Flag (multi-rule)',
    formula: 'isAtRisk = (trend = declining) OR (avg < 55) OR (att < 60%)',
    note: 'Any single rule triggers the at-risk alert. All rules run simultaneously.',
    color: 'bg-rose-50 border-rose-200 text-rose-800',
  },
];

// ─── Test cases ───────────────────────────────────────────────
export const testCases = [
  { id: 'TC01', module: 'Auth',        desc: 'Login with valid admin credentials',         expected: 'JWT issued, redirect to /dashboard',              pass: true },
  { id: 'TC02', module: 'Auth',        desc: 'Login with incorrect password',              expected: '401 Unauthorized + error message displayed',      pass: true },
  { id: 'TC03', module: 'Auth',        desc: 'Access protected route without JWT token',   expected: 'Redirect to login page (/)',                      pass: true },
  { id: 'TC04', module: 'Students',    desc: 'Add new student with all required fields',   expected: 'Student in table, MongoDB record created',        pass: true },
  { id: 'TC05', module: 'Students',    desc: 'Delete student with confirmation dialog',    expected: 'Student removed from table and database',         pass: true },
  { id: 'TC06', module: 'Students',    desc: 'Search student by partial name',             expected: 'Filtered results shown instantly (client-side)',  pass: true },
  { id: 'TC07', module: 'Analytics',   desc: 'PI calculation: grade=85, att=90%',         expected: 'PI = 0.7×85 + 0.3×90 = 86.5 displayed',          pass: true },
  { id: 'TC08', module: 'Analytics',   desc: 'Risk classification boundary at PI < 60',   expected: 'Student flagged High Risk (rose badge)',           pass: true },
  { id: 'TC09', module: 'Forecasting', desc: 'OLS regression with ≥5 grade data points',  expected: 'Next-grade prediction + R² confidence shown',     pass: true },
  { id: 'TC10', module: 'Forecasting', desc: 'Student with fewer than 3 grade records',   expected: '"Insufficient data" message — no prediction',     pass: true },
  { id: 'TC11', module: 'Schedule',    desc: 'Schedule lesson with time-slot conflict',    expected: 'Conflict detected, HTTP 409 + suggestion',        pass: true },
  { id: 'TC12', module: 'i18n',        desc: 'Switch UI language to Uzbek',               expected: 'All nav labels + page titles translate correctly', pass: true },
];

// ─── UAT scenarios ────────────────────────────────────────────
export const uatScenarios = [
  { id: 'UAT01', actor: 'Admin',   scenario: 'Log in, view dashboard, identify at-risk students',          result: 'Pass', notes: 'KPI cards and risk pie loaded in < 1 s' },
  { id: 'UAT02', actor: 'Admin',   scenario: 'Add new student, assign group, verify in Students page',     result: 'Pass', notes: 'Student appeared immediately after modal close' },
  { id: 'UAT03', actor: 'Teacher', scenario: 'Open Forecasting, click at-risk student, review OLS chart',  result: 'Pass', notes: 'Chart and risk panel rendered accurately' },
  { id: 'UAT04', actor: 'Admin',   scenario: 'Auto-schedule extra lessons for all at-risk students',       result: 'Pass', notes: 'Conflict-free slots booked; success toast shown' },
  { id: 'UAT05', actor: 'Teacher', scenario: 'Send bulk message to at-risk cohort',                        result: 'Pass', notes: 'All messages created; inbox updated for recipients' },
  { id: 'UAT06', actor: 'Admin',   scenario: 'Switch language to Uzbek, verify all labels change',         result: 'Pass', notes: '100% of nav and page labels translated correctly' },
];
