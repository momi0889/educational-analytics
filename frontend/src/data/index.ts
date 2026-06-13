/**
 * src/data/index.ts
 * Central re-export for all static data used across the app.
 * Import from '@/data' anywhere in the project.
 */

// Student generator + derived summaries
export {
  MALE_NAMES, FEMALE_NAMES, LAST_NAMES,
  DEPARTMENTS, TEACHERS,
  generateStudents,
  allStudents,
  studentSummary,
  top50,
  atRiskList,
  deptSummary,
  yearSummary,
} from './students';
export type { GeneratedStudent } from './students';

// Chart / visualisation data
export {
  performanceTrend,
  deptTrend,
  yearTrend,
  subjectData,
  examTypeData,
  riskData,
  riskTimeline,
  attendanceMonthly,
  attendanceBySubject,
  gradesSample,
  forecastTrend,
  subjectSemesterTrend,
} from './charts';

// Analytics, forecasts, test data
export {
  systemStats,
  forecastSummary,
  top25,
  atRiskSample,
  formulas,
  testCases,
  uatScenarios,
} from './analytics';

// Architecture, modules, config
export {
  architecture,
  apiRoutes,
  schema,
  techStack,
  sprints,
  ganttRows,
  modules,
  learningOutcomes,
} from './config';
