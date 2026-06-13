/**
 * src/data/students.ts
 * Generates 10,000 students deterministically (no random — same output every run).
 * Heavy arrays are NOT exported to client; the report page imports only summaries.
 */

// ─── Name pools ────────────────────────────────────────────
export const MALE_NAMES = [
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

export const FEMALE_NAMES = [
  'Aziza','Adolat',
  'Barno',
  'Dildora','Dilnoza','Dilrabo','Durona',
  'Feruza','Fotima',
  'Gavhar','Gulnora','Gulsanam','Gulbahor',
  'Hulkar','Hamida',
  'Iroda',
  'Kamola',
  'Lola','Lobar',
  'Maftuna','Malika','Mohira','Munira','Muazzam',
  'Nargiza','Nilufar','Nodira','Nozima','Nafisa',
  'Oydin','Oygul','Ozoda','Oysha',
  'Rayhona','Rohila','Rano',
  'Robiya',
  'Sarvinoz','Sevinch','Shaxlo','Sitora','Shahnoza',
  'Umida',
  'Xurmo','Xilola','Xusan',
  'Yulduz','Yoqimli',
  'Zulfiya','Zumrad','Zilola','Zarnigor',
];

export const LAST_NAMES = [
  'Abdullayev','Ahmedov','Alijonov','Alimov','Askarov','Azimov',
  'Baxtiyorov','Boymurodov',
  'Choriyev',
  'Eshmatov','Ergashev',
  'Hamidov','Haydarov','Holmatov','Hasanov',
  'Ismoilov','Ibragimov',
  'Karimov','Komilов',
  'Mamatov','Mirzayev',
  'Nazarov','Normatov','Nishonov','Norqoʻziyev',
  'Qodirov','Qosimov',
  'Razzaqov','Rahimov',
  'Salimov','Sobirov',
  'Tashmatov','Tojiboyev','Tursunov',
  'Umarov','Urinov',
  'Xolmatov','Xasanov',
  'Yunusov','Yusupov',
  'Zokirov',
];

// ─── Departments ────────────────────────────────────────────
export const DEPARTMENTS: Record<string, string> = {
  CS: 'Computer Science',
  IS: 'Information Systems',
  SE: 'Software Engineering',
  DS: 'Data Science',
  CY: 'Cybersecurity',
};

export const TEACHERS: Record<string, string[]> = {
  CS: ['Dr. Kamoliddin Nazarov', 'Prof. Malika Umarova', 'Dr. Zafar Toshmatov', 'Prof. Dilorom Ergasheva'],
  IS: ['Dr. Ulugbek Rahimov', 'Prof. Shahnoza Yusupova', 'Dr. Bobur Mirzayev', 'Prof. Feruza Xolmatova'],
  SE: ['Dr. Akbar Hamidov', 'Prof. Gulnora Tursunova', 'Dr. Sardor Normatov', 'Prof. Nargiza Qodirova'],
  DS: ['Dr. Aziz Toshmatov', 'Prof. Ozoda Raximova', 'Dr. Jasur Ergashev', 'Prof. Barno Sobiрова'],
  CY: ['Dr. Mirzo Alijonov', 'Prof. Kamola Baxtiyorova', 'Dr. Sanjar Ismoilov', 'Prof. Zulfiya Umarov'],
};

// ─── Deterministic PRNG (LCG) ───────────────────────────────
function prng(seed: number): number {
  const s = (seed * 1664525 + 1013904223) >>> 0;
  return s / 0x100000000; // 0..1
}
function ri(seed: number, min: number, max: number): number {
  return Math.floor(prng(seed) * (max - min + 1)) + min;
}

// ─── Pattern distribution (10 000 students) ─────────────────
// high:35  medium:30  improving:15  declining:12  at-risk:8
const PATTERN_WEIGHTS = [
  ...Array(35).fill('high'),
  ...Array(30).fill('medium'),
  ...Array(15).fill('improving'),
  ...Array(12).fill('declining'),
  ...Array(8).fill('at-risk'),
] as const;
type Pattern = 'high' | 'medium' | 'improving' | 'declining' | 'at-risk';

function gradeFor(pattern: Pattern, seed: number): number {
  switch (pattern) {
    case 'high':      return Math.min(100, ri(seed, 80, 98));
    case 'medium':    return ri(seed, 62, 78);
    case 'improving': return ri(seed, 58, 82);
    case 'declining': return ri(seed, 45, 72);
    case 'at-risk':   return ri(seed, 28, 52);
  }
}
function attFor(pattern: Pattern, seed: number): number {
  switch (pattern) {
    case 'high':      return ri(seed, 90, 99);
    case 'medium':    return ri(seed, 75, 90);
    case 'improving': return ri(seed, 70, 88);
    case 'declining': return ri(seed, 55, 75);
    case 'at-risk':   return ri(seed, 40, 62);
  }
}

// ─── Student shape ───────────────────────────────────────────
export interface GeneratedStudent {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  group: string;
  department: string;
  major: string;
  year: number;
  pattern: Pattern;
  avgGrade: number;
  attendanceRate: number;
  pi: number;
  riskLevel: 'low' | 'medium' | 'high';
  trend: 'improving' | 'declining' | 'stable';
  predicted: number;
  slope: number;
  r2: number;
  teacher: string;
  email: string;
  isAtRisk: boolean;
}

// ─── Main generator ──────────────────────────────────────────
export function generateStudents(count = 10_000): GeneratedStudent[] {
  const students: GeneratedStudent[] = [];
  const deptKeys = Object.keys(DEPARTMENTS); // 5 depts

  for (let i = 0; i < count; i++) {
    const s1 = i * 31 + 7;
    const s2 = i * 53 + 13;
    const s3 = i * 97 + 19;
    const s4 = i * 137 + 29;
    const s5 = i * 179 + 37;
    const s6 = i * 211 + 41;

    // Department and group (100 groups × 100 students)
    const deptIdx = Math.floor(i / 2000);          // 2000 students per dept
    const groupInDept = Math.floor((i % 2000) / 20); // 100 groups per dept
    const deptKey = deptKeys[deptIdx % 5];
    const year = Math.floor(groupInDept / 25) + 1;  // years 1-4
    const section = String.fromCharCode(65 + (groupInDept % 25)); // A-Y
    const group = `${deptKey}-${year}${section}`;

    // Pattern
    const pattern = PATTERN_WEIGHTS[i % 100] as Pattern;

    // Name
    const isMale = prng(s1) > 0.48;
    const namePool = isMale ? MALE_NAMES : FEMALE_NAMES;
    const firstName = namePool[ri(s2, 0, namePool.length - 1)];
    const lastName = LAST_NAMES[ri(s3, 0, LAST_NAMES.length - 1)];

    // Grades & attendance
    const avgGrade = gradeFor(pattern, s4);
    const attendanceRate = attFor(pattern, s5);
    const pi = Math.round((0.7 * avgGrade + 0.3 * attendanceRate) * 10) / 10;

    // Risk
    const riskLevel: 'low' | 'medium' | 'high' =
      pi >= 65 ? 'low' : pi >= 50 ? 'medium' : 'high';

    // Trend
    const trendRaw = prng(s6);
    const trend: 'improving' | 'declining' | 'stable' =
      pattern === 'improving' ? 'improving'
      : pattern === 'declining' || pattern === 'at-risk' ? 'declining'
      : trendRaw > 0.6 ? 'improving' : trendRaw > 0.3 ? 'stable' : 'declining';

    // Slope & R²
    const slope =
      trend === 'improving' ? Math.round((0.5 + prng(s1 + 1) * 1.5) * 100) / 100
      : trend === 'declining' ? -Math.round((0.4 + prng(s2 + 1) * 1.8) * 100) / 100
      : Math.round((-0.2 + prng(s3 + 1) * 0.4) * 100) / 100;

    const r2 = ri(s4 + 1, 55, 94);
    const predicted = Math.min(100, Math.max(0, Math.round((avgGrade + slope * 2) * 10) / 10));

    const teacherPool = TEACHERS[deptKey];
    const teacher = teacherPool[ri(s5 + 1, 0, teacherPool.length - 1)];

    students.push({
      id: `STU${String(i + 1).padStart(5, '0')}`,
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      group,
      department: deptKey,
      major: DEPARTMENTS[deptKey],
      year,
      pattern,
      avgGrade,
      attendanceRate,
      pi,
      riskLevel,
      trend,
      predicted,
      slope,
      r2,
      teacher,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase().replace(/[^a-z]/g, '')}${i}@student.edu.uz`,
      isAtRisk: riskLevel === 'high' || (trend === 'declining' && avgGrade < 55) || attendanceRate < 60,
    });
  }
  return students;
}

// ─── Pre-computed collections (exported for report page) ────
export const allStudents: GeneratedStudent[] = generateStudents(10_000);

// Summary stats
export const studentSummary = (() => {
  const total = allStudents.length;
  const low  = allStudents.filter(s => s.riskLevel === 'low').length;
  const med  = allStudents.filter(s => s.riskLevel === 'medium').length;
  const high = allStudents.filter(s => s.riskLevel === 'high').length;
  const atRisk = allStudents.filter(s => s.isAtRisk).length;
  const improving = allStudents.filter(s => s.trend === 'improving').length;
  const declining = allStudents.filter(s => s.trend === 'declining').length;
  const stable  = allStudents.filter(s => s.trend === 'stable').length;
  const avgPI   = Math.round(allStudents.reduce((a, s) => a + s.pi, 0) / total * 10) / 10;
  const avgGrade= Math.round(allStudents.reduce((a, s) => a + s.avgGrade, 0) / total * 10) / 10;
  const avgAtt  = Math.round(allStudents.reduce((a, s) => a + s.attendanceRate, 0) / total * 10) / 10;
  return { total, low, med, high, atRisk, improving, declining, stable, avgPI, avgGrade, avgAtt };
})();

// Top 50 performers (sorted by PI desc)
export const top50 = [...allStudents].sort((a, b) => b.pi - a.pi).slice(0, 50);

// At-risk list (top 30 worst)
export const atRiskList = allStudents.filter(s => s.isAtRisk).slice(0, 30);

// Per-department summary
export const deptSummary = (() => {
  const keys = Object.keys(DEPARTMENTS);
  return keys.map(dept => {
    const group = allStudents.filter(s => s.department === dept);
    const total = group.length;
    const avgPI   = Math.round(group.reduce((a, s) => a + s.pi, 0) / total * 10) / 10;
    const avgGrade= Math.round(group.reduce((a, s) => a + s.avgGrade, 0) / total * 10) / 10;
    const avgAtt  = Math.round(group.reduce((a, s) => a + s.attendanceRate, 0) / total * 10) / 10;
    const low  = group.filter(s => s.riskLevel === 'low').length;
    const med  = group.filter(s => s.riskLevel === 'medium').length;
    const high = group.filter(s => s.riskLevel === 'high').length;
    return { dept, name: DEPARTMENTS[dept], total, avgPI, avgGrade, avgAtt, low, med, high };
  });
})();

// Year-level summary
export const yearSummary = [1, 2, 3, 4].map(yr => {
  const group = allStudents.filter(s => s.year === yr);
  const total = group.length;
  if (!total) return { year: yr, total: 0, avgPI: 0, avgGrade: 0, avgAtt: 0, atRisk: 0 };
  return {
    year: yr,
    total,
    avgPI:    Math.round(group.reduce((a, s) => a + s.pi, 0) / total * 10) / 10,
    avgGrade: Math.round(group.reduce((a, s) => a + s.avgGrade, 0) / total * 10) / 10,
    avgAtt:   Math.round(group.reduce((a, s) => a + s.attendanceRate, 0) / total * 10) / 10,
    atRisk:   group.filter(s => s.isAtRisk).length,
  };
});
