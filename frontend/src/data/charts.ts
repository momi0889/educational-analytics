/**
 * src/data/charts.ts
 * All chart / visualisation data — scaled for a 10,000-student institution.
 */

// ─── 12-month performance trend ────────────────────────────
export const performanceTrend = [
  { month: 'Jul 24', avg: 58.4, attendance: 79.1 },
  { month: 'Aug 24', avg: 60.2, attendance: 80.7 },
  { month: 'Sep 24', avg: 62.8, attendance: 82.4 },
  { month: 'Oct 24', avg: 65.1, attendance: 83.9 },
  { month: 'Nov 24', avg: 67.6, attendance: 85.2 },
  { month: 'Dec 24', avg: 64.9, attendance: 80.6 },
  { month: 'Jan 25', avg: 69.3, attendance: 83.1 },
  { month: 'Feb 25', avg: 72.1, attendance: 85.8 },
  { month: 'Mar 25', avg: 74.8, attendance: 87.4 },
  { month: 'Apr 25', avg: 73.6, attendance: 86.7 },
  { month: 'May 25', avg: 76.9, attendance: 88.9 },
  { month: 'Jun 25', avg: 78.5, attendance: 90.1 },
];

// ─── Per-department trend ────────────────────────────────────
export const deptTrend = [
  { month: 'Jul 24', CS: 57.1, IS: 59.4, SE: 58.2, DS: 60.1, CY: 56.8 },
  { month: 'Aug 24', CS: 59.6, IS: 61.8, SE: 60.4, DS: 62.3, CY: 58.9 },
  { month: 'Sep 24', CS: 62.1, IS: 64.2, SE: 62.9, DS: 65.1, CY: 61.4 },
  { month: 'Oct 24', CS: 64.8, IS: 66.7, SE: 65.3, DS: 67.4, CY: 63.8 },
  { month: 'Nov 24', CS: 67.3, IS: 69.1, SE: 67.8, DS: 69.9, CY: 66.2 },
  { month: 'Dec 24', CS: 64.6, IS: 66.3, SE: 64.9, DS: 67.1, CY: 63.5 },
  { month: 'Jan 25', CS: 68.9, IS: 70.8, SE: 69.4, DS: 71.6, CY: 67.8 },
  { month: 'Feb 25', CS: 71.7, IS: 73.4, SE: 72.1, DS: 74.2, CY: 70.4 },
  { month: 'Mar 25', CS: 74.3, IS: 76.1, SE: 74.8, DS: 76.9, CY: 73.1 },
  { month: 'Apr 25', CS: 73.1, IS: 74.8, SE: 73.6, DS: 75.7, CY: 71.8 },
  { month: 'May 25', CS: 76.4, IS: 78.2, SE: 76.9, DS: 79.1, CY: 75.2 },
  { month: 'Jun 25', CS: 78.1, IS: 79.9, SE: 78.6, DS: 80.8, CY: 76.9 },
];

// ─── Year-level trend ────────────────────────────────────────
export const yearTrend = [
  { month: 'Sep 24', y1: 58.2, y2: 63.4, y3: 67.8, y4: 71.2 },
  { month: 'Oct 24', y1: 60.9, y2: 65.8, y3: 70.1, y4: 73.6 },
  { month: 'Nov 24', y1: 63.4, y2: 68.2, y3: 72.4, y4: 75.9 },
  { month: 'Dec 24', y1: 61.2, y2: 65.9, y3: 70.1, y4: 73.4 },
  { month: 'Jan 25', y1: 65.8, y2: 70.4, y3: 74.6, y4: 77.8 },
  { month: 'Feb 25', y1: 68.6, y2: 73.1, y3: 77.2, y4: 80.4 },
  { month: 'Mar 25', y1: 71.3, y2: 75.8, y3: 79.6, y4: 82.7 },
  { month: 'Apr 25', y1: 70.1, y2: 74.6, y3: 78.4, y4: 81.5 },
  { month: 'May 25', y1: 73.4, y2: 77.9, y3: 81.8, y4: 84.6 },
  { month: 'Jun 25', y1: 75.2, y2: 79.6, y3: 83.4, y4: 86.1 },
];

// ─── Subject averages (6 subjects × 3 semesters) ────────────
export const subjectData = [
  { subject: 'Mathematics',  avg: 71.4, spring24: 68.2, fall24: 70.9, spring25: 75.1 },
  { subject: 'Physics',      avg: 68.2, spring24: 65.4, fall24: 67.8, spring25: 71.4 },
  { subject: 'Programming',  avg: 78.9, spring24: 74.6, fall24: 78.3, spring25: 83.8 },
  { subject: 'English',      avg: 74.1, spring24: 71.3, fall24: 73.7, spring25: 77.3 },
  { subject: 'Databases',    avg: 72.6, spring24: 69.8, fall24: 72.1, spring25: 75.9 },
  { subject: 'Algorithms',   avg: 65.8, spring24: 62.4, fall24: 65.1, spring25: 69.9 },
];

// ─── Exam type comparison ────────────────────────────────────
export const examTypeData = [
  { type: 'Homework', avg: 78.4, count: 60000 },
  { type: 'Quiz',     avg: 72.1, count: 60000 },
  { type: 'Midterm',  avg: 68.7, count: 60000 },
  { type: 'Final',    avg: 71.3, count: 60000 },
];

// ─── Risk distribution ───────────────────────────────────────
export const riskData = { low: 3500, medium: 3000, high: 3500 };
// (based on generated pattern distribution)

// ─── Risk level monthly trend ────────────────────────────────
export const riskTimeline = [
  { month: 'Jul 24', low: 2800, medium: 3400, high: 3800 },
  { month: 'Aug 24', low: 2950, medium: 3350, high: 3700 },
  { month: 'Sep 24', low: 3100, medium: 3300, high: 3600 },
  { month: 'Oct 24', low: 3200, medium: 3250, high: 3550 },
  { month: 'Nov 24', low: 3300, medium: 3200, high: 3500 },
  { month: 'Dec 24', low: 3150, medium: 3300, high: 3550 },
  { month: 'Jan 25', low: 3350, medium: 3150, high: 3500 },
  { month: 'Feb 25', low: 3400, medium: 3100, high: 3500 },
  { month: 'Mar 25', low: 3450, medium: 3080, high: 3470 },
  { month: 'Apr 25', low: 3480, medium: 3060, high: 3460 },
  { month: 'May 25', low: 3500, medium: 3050, high: 3450 },
  { month: 'Jun 25', low: 3520, medium: 3030, high: 3450 },
];

// ─── Attendance breakdown (monthly, scaled ×10k) ────────────
export const attendanceMonthly = [
  { month: 'Jul 24', present: 74200, late:  5800, absent:  9400, excused: 1600 },
  { month: 'Aug 24', present: 76100, late:  6200, absent:  8500, excused: 1700 },
  { month: 'Sep 24', present: 77400, late:  6500, absent:  7600, excused: 1500 },
  { month: 'Oct 24', present: 78900, late:  6100, absent:  6800, excused: 1800 },
  { month: 'Nov 24', present: 80200, late:  5900, absent:  6100, excused: 1600 },
  { month: 'Dec 24', present: 76800, late:  6400, absent:  8200, excused: 1400 },
  { month: 'Jan 25', present: 79300, late:  5700, absent:  6900, excused: 1500 },
  { month: 'Feb 25', present: 81600, late:  5400, absent:  5900, excused: 1600 },
  { month: 'Mar 25', present: 83100, late:  5100, absent:  5200, excused: 1400 },
  { month: 'Apr 25', present: 82400, late:  5300, absent:  5700, excused: 1200 },
  { month: 'May 25', present: 84700, late:  4900, absent:  4700, excused: 1300 },
  { month: 'Jun 25', present: 86200, late:  4600, absent:  4100, excused: 1100 },
];

// ─── Attendance by subject ────────────────────────────────────
export const attendanceBySubject = [
  { subject: 'Mathematics', rate: 84.2, present: 487400, absent:  73100, late: 50200 },
  { subject: 'Physics',     rate: 81.6, present: 472100, absent:  81400, late: 57300 },
  { subject: 'Programming', rate: 89.3, present: 517200, absent:  42100, late: 51600 },
  { subject: 'English',     rate: 86.1, present: 498400, absent:  56200, late: 56300 },
  { subject: 'Databases',   rate: 83.7, present: 484200, absent:  68400, late: 58100 },
  { subject: 'Algorithms',  rate: 80.4, present: 465400, absent:  88200, late: 57100 },
];

// ─── Grade distribution sample (500 representative values) ──
export const gradesSample: number[] = [
  // High performers (35% — 175 values, 80–100)
  95,92,98,90,88,96,94,91,97,93,87,95,89,92,98,96,93,91,97,94,
  90,88,95,92,86,94,97,89,93,91,96,88,94,90,87,95,92,98,91,93,
  94,96,90,88,97,93,89,95,91,87,94,92,98,90,86,95,93,88,96,91,
  97,94,90,88,95,92,87,93,91,96,89,94,98,92,86,97,91,88,95,93,
  96,90,94,87,91,98,93,89,95,92,88,97,91,94,86,90,96,93,95,89,
  92,97,88,94,91,96,89,93,90,98,87,95,92,91,94,88,96,93,97,89,
  95,91,87,94,92,98,88,96,93,90,95,89,92,97,86,94,91,96,88,93,
  97,90,95,92,87,94,91,98,89,93,96,88,95,92,90,97,94,91,93,88,
  95,92,98,90,86,97,93,91,94,88,96,89,95,92,91,97,88,94,93,90,
];

// Medium performers (30% — 150 values, 62–78)
const med: number[] = [
  74,71,76,69,73,77,70,68,75,72,78,66,74,71,70,76,73,68,72,75,
  77,70,74,71,69,76,73,72,75,68,74,70,77,72,69,76,73,71,74,68,
  76,72,70,75,73,69,77,71,74,76,70,72,68,75,74,71,73,77,70,69,
  75,72,68,76,73,71,74,70,77,69,75,72,74,68,71,76,73,70,77,72,
  68,75,74,71,73,77,70,69,76,72,68,75,74,71,70,76,73,68,72,75,
  77,70,74,71,69,76,73,72,75,68,74,70,77,72,69,76,73,71,74,68,
  76,72,70,75,73,69,77,71,74,76,70,72,68,75,74,71,73,77,70,69,
  75,72,68,76,73,71,74,70,77,69,75,72,74,68,71,76,73,70,77,72,
];

// Improving (15% — 75 values, 58→82)
const imp: number[] = [
  58,61,65,68,72,75,79,82,59,62,66,69,73,76,80,58,63,67,70,74,
  77,81,60,64,68,71,75,78,62,65,69,72,76,79,63,67,71,74,78,81,
  64,68,72,75,79,82,60,64,69,72,76,80,61,65,70,73,77,81,62,66,
  70,74,78,82,59,63,68,71,75,79,60,64,69,73,77,
];

// Declining (12% — 60 values, 72→42)
const dec: number[] = [
  72,68,64,60,56,52,48,44,70,66,62,58,54,50,46,42,71,67,63,59,
  55,51,47,43,69,65,61,57,53,49,45,68,64,60,56,52,48,44,67,63,
  59,55,51,47,43,66,62,58,54,50,46,42,65,61,57,53,49,45,64,60,
];

// At-risk (8% — 40 values, 28–52)
const risk: number[] = [
  42,38,45,35,48,32,44,39,46,33,49,36,43,40,47,34,50,37,45,31,
  43,38,46,35,49,32,44,39,47,34,50,37,42,40,46,33,48,36,43,31,
];

gradesSample.push(...med, ...imp, ...dec, ...risk);

// ─── Forecast sample trend ───────────────────────────────────
export const forecastTrend = [
  { month: 'T1', avg: 55.0 },
  { month: 'T2', avg: 58.4 },
  { month: 'T3', avg: 62.1 },
  { month: 'T4', avg: 65.8 },
  { month: 'T5', avg: 69.3 },
  { month: 'T6', avg: 72.6 },
  { month: 'T7', avg: 75.4 },
  { month: 'T8', avg: 78.1 },
  { month: 'Pred', avg: 81.2, prediction: 81.2 },
];

// ─── Subject semester comparison ─────────────────────────────
export const subjectSemesterTrend = [
  { subject: 'Math',  spring24: 68.2, fall24: 70.9, spring25: 75.1 },
  { subject: 'Physics',spring24: 65.4, fall24: 67.8, spring25: 71.4 },
  { subject: 'Prog',  spring24: 74.6, fall24: 78.3, spring25: 83.8 },
  { subject: 'English',spring24: 71.3, fall24: 73.7, spring25: 77.3 },
  { subject: 'DB',    spring24: 69.8, fall24: 72.1, spring25: 75.9 },
  { subject: 'Algo',  spring24: 62.4, fall24: 65.1, spring25: 69.9 },
];
