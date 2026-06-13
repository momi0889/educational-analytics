export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher';
}

export interface PerformanceHistoryEntry {
  date: string;
  score: number;
  note?: string;
}

export interface Student {
  _id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  group: string;
  year: number;
  major: string;
  enrollmentDate: string;
  phone?: string;
  isActive: boolean;
  status: 'improved' | 'declined' | 'risk' | 'needs_attention' | 'stable';
  assignedTeacher: string;
  recommendations: string[];
  performanceHistory: PerformanceHistoryEntry[];
  lastUpdated: string;
}

export interface Grade {
  _id: string;
  student: Student | string;
  subject: string;
  score: number;
  examType: 'homework' | 'quiz' | 'midterm' | 'final' | 'project';
  semester: string;
  date: string;
  notes?: string;
}

export interface AttendanceRecord {
  _id: string;
  student: Student | string;
  date: string;
  subject: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  notes?: string;
}

export interface Lesson {
  _id: string;
  student: Student | string;
  studentName: string;
  teacherName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  subject: string;
  topic: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  isAutoScheduled: boolean;
}

export type RiskLevel = 'low' | 'medium' | 'high';
export type TrendDirection = 'improving' | 'declining' | 'stable';
export type StudentStatus = 'improved' | 'declined' | 'risk' | 'needs_attention' | 'stable';

export interface SubjectGrade {
  scores: number[];
  avg: number;
  count: number;
}

export interface GradeTrendPoint {
  month: string;
  avg: number;
}

export interface StudentAnalytics {
  studentId: string;
  student?: Student;
  avgGrade: number;
  attendanceRate: number;
  performanceIndex: number;
  riskLevel: RiskLevel;
  rank: number;
  totalGrades: number;
  totalClasses: number;
  subjectGrades: Record<string, SubjectGrade>;
  gradeTrend: GradeTrendPoint[];
}

export interface SystemAnalytics {
  totalStudents: number;
  avgPerformance: number;
  avgAttendance: number;
  riskDistribution: { low: number; medium: number; high: number };
  subjectAverages: { subject: string; avg: number }[];
  studentAnalytics: StudentAnalytics[];
}

export interface ForecastData {
  studentId: string;
  student?: Student;
  gradeTrend: TrendDirection;
  gradeSlope: number;
  nextGradePrediction: number;
  gradeHistory: number[];
  movingAverage: number[];
  attendanceTrend: TrendDirection;
  attendanceHistory: { month: string; rate: number }[];
  isAtRisk: boolean;
  confidenceScore: number;
}

export interface SystemForecast {
  forecasts: ForecastData[];
  summary: {
    total: number;
    atRiskCount: number;
    improvingCount: number;
    decliningCount: number;
    stableCount: number;
  };
}

export interface KPIs {
  totalStudents: number;
  avgPerformance: number;
  avgAttendance: number;
  riskDistribution: { low: number; medium: number; high: number };
  atRiskCount: number;
  improvingCount: number;
  decliningCount: number;
}
