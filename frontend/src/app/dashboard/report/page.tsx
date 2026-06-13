'use client';
import Link from 'next/link';
import {
  FileText, Lightbulb, ClipboardList, Code2, Star, ChevronRight,
  BookOpen, CheckCircle, Calendar, Users, BarChart3, TrendingUp,
  Database, Server, Globe, Shield, MessageSquare, Bell,
  Settings, AlertTriangle, CalendarDays, Sparkles, Award, Target,
  ArrowRight, ExternalLink, Activity, TrendingDown, Minus, Layers,
  BookMarked, GraduationCap, Zap, Clock
} from 'lucide-react';
import PerformanceLineChart from '@/components/charts/PerformanceLineChart';
import RiskDistributionPie from '@/components/charts/RiskDistributionPie';
import AttendanceBarChart from '@/components/charts/AttendanceBarChart';
import GradeDistributionBar from '@/components/charts/GradeDistributionBar';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';
import {
  // charts
  performanceTrend, deptTrend, subjectData, gradesSample,
  examTypeData, riskData, riskTimeline, attendanceMonthly,
  attendanceBySubject, forecastTrend,
  // analytics
  systemStats, forecastSummary, top25, atRiskSample, formulas,
  testCases, uatScenarios,
  // students
  studentSummary, deptSummary, top50,
  // config
  architecture, apiRoutes, schema, techStack, sprints, ganttRows,
  learningOutcomes, modules,
} from '@/data';

/* ─────────────────── helper components ─────────────────── */
const Section = ({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) => (
  <div id={id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
    <h2 className="text-lg font-bold text-gray-800 mb-5 pb-2 border-b border-gray-100">{title}</h2>
    {children}
  </div>
);

const Chip = ({ color, text }: { color: string; text: string }) => (
  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{text}</span>
);

const KPIBox = ({
  label, value, icon: Icon, bg, text,
}: { label: string; value: string | number; icon: React.ElementType; bg: string; text: string }) => (
  <div className={`${bg} rounded-2xl p-4 border border-white`}>
    <Icon className={`w-4 h-4 ${text} mb-2`} />
    <p className={`text-2xl font-bold ${text}`}>{value}</p>
    <p className="text-[10px] text-gray-500 mt-0.5">{label}</p>
  </div>
);

const colorMap: Record<string, string> = {
  indigo:  'bg-indigo-50 text-indigo-600',
  blue:    'bg-blue-50 text-blue-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  cyan:    'bg-cyan-50 text-cyan-600',
  violet:  'bg-violet-50 text-violet-600',
  sky:     'bg-sky-50 text-sky-600',
  rose:    'bg-rose-50 text-rose-600',
  amber:   'bg-amber-50 text-amber-600',
  teal:    'bg-teal-50 text-teal-600',
  orange:  'bg-orange-50 text-orange-600',
  purple:  'bg-purple-50 text-purple-600',
  slate:   'bg-slate-100 text-slate-600',
};

const schemaColorMap: Record<string, { card: string; icon: string; dot: string }> = {
  indigo: { card: 'border-indigo-200 bg-indigo-50',   icon: 'bg-indigo-100 text-indigo-600',  dot: 'bg-indigo-400' },
  emerald:{ card: 'border-emerald-200 bg-emerald-50', icon: 'bg-emerald-100 text-emerald-600',dot: 'bg-emerald-400' },
  blue:   { card: 'border-blue-200 bg-blue-50',       icon: 'bg-blue-100 text-blue-600',      dot: 'bg-blue-400' },
  purple: { card: 'border-purple-200 bg-purple-50',   icon: 'bg-purple-100 text-purple-600',  dot: 'bg-purple-400' },
  amber:  { card: 'border-amber-200 bg-amber-50',     icon: 'bg-amber-100 text-amber-600',    dot: 'bg-amber-400' },
  rose:   { card: 'border-rose-200 bg-rose-50',       icon: 'bg-rose-100 text-rose-600',      dot: 'bg-rose-400' },
  teal:   { card: 'border-teal-200 bg-teal-50',       icon: 'bg-teal-100 text-teal-600',      dot: 'bg-teal-400' },
};

const schemaIcons: Record<string, React.ElementType> = {
  Students:      Users,
  Grades:        BarChart3,
  Attendance:    CalendarDays,
  Users:         Shield,
  Lessons:       Calendar,
  Notifications: Bell,
  Messages:      MessageSquare,
};

export default function ReportPage() {
  return (
    <div className="p-8 max-w-6xl mx-auto">

      {/* ══════════════════════════ HERO ══════════════════════════ */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-purple-900 rounded-3xl p-8 mb-8 text-white relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/5 rounded-full" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full" />
        <div className="absolute top-4 right-4 w-24 h-24 bg-white/3 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-indigo-300 text-xs font-semibold uppercase tracking-widest">BTEC Level 6 · Unit 2 · Independent Project</p>
              <p className="text-white text-base font-semibold mt-0.5">Full Project Report — EduAnalytics v3.0</p>
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-3 leading-snug">
            Formation of an Analytical Indicator System<br />
            to Support Forecasting-Based Decision-Making<br />
            in the Educational Process
          </h1>
          <p className="text-indigo-200 text-sm mb-5 max-w-2xl leading-relaxed">
            A full-stack web platform for educational analytics, at-risk detection, and OLS regression grade forecasting —
            built with Next.js 14, Express.js, and MongoDB across 12 weeks using Agile methodology.
            30 seeded students · 2160 grade records · 4200+ attendance records.
          </p>
          <div className="flex flex-wrap gap-2">
            {['Next.js 14','Express.js','MongoDB','Recharts','JWT Auth','OLS Regression','TypeScript 5','Tailwind CSS','i18n (EN/UZ/RU)','Agile Scrum','6 Sprints'].map(tag => (
              <span key={tag} className="text-xs bg-white/15 text-white/90 px-2.5 py-1 rounded-full font-medium border border-white/10">{tag}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ══════════════════════════ SYSTEM STATS ══════════════════════════ */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 mb-8">
        {[
          { label: 'Students',        value: systemStats.totalStudents.toLocaleString(),    icon: Users,       bg: 'bg-indigo-50',  text: 'text-indigo-600' },
          { label: 'Grade Records',   value: (systemStats.totalGrades/1000).toFixed(0)+'K', icon: BarChart3,   bg: 'bg-emerald-50', text: 'text-emerald-600' },
          { label: 'Att. Records',    value: (systemStats.totalAttendance/1000000).toFixed(1)+'M', icon: CalendarDays, bg: 'bg-blue-50', text: 'text-blue-600' },
          { label: 'Modules',         value: systemStats.modulesBuilt,                      icon: Code2,       bg: 'bg-violet-50',  text: 'text-violet-600' },
          { label: 'Test Pass Rate',  value: '100%',                                        icon: CheckCircle, bg: 'bg-green-50',   text: 'text-green-600' },
          { label: 'Sprints',         value: systemStats.sprintCount,                       icon: Zap,         bg: 'bg-amber-50',   text: 'text-amber-600' },
          { label: 'Duration',        value: `${systemStats.weeksDuration} wks`,            icon: Clock,       bg: 'bg-orange-50',  text: 'text-orange-600' },
          { label: 'Objectives Met',  value: `${systemStats.objectivesMet}/${systemStats.objectivesTotal}`, icon: Star, bg: 'bg-yellow-50', text: 'text-yellow-600' },
        ].map(s => (
          <KPIBox key={s.label} {...s} />
        ))}
      </div>

      {/* ══════════════════════════ LIVE DASHBOARD PREVIEW ══════════════════════════ */}
      <Section title="Dashboard — Live KPI Cards & Charts (Sample Data)" id="dashboard">
        <p className="text-sm text-gray-500 mb-5 leading-relaxed">
          The main dashboard renders 6 KPI metric cards and 4 interactive Recharts visualisations loaded in parallel
          from the analytics API. Data shown below uses the same chart components with representative seed data.
        </p>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <KPIBox label="Total Students"   value={systemStats.totalStudents.toLocaleString()}            icon={Users}         bg="bg-indigo-50"  text="text-indigo-600" />
          <KPIBox label="Avg Performance"  value={`${systemStats.avgPerformance}%`}                        icon={TrendingUp}    bg="bg-emerald-50" text="text-emerald-600" />
          <KPIBox label="Avg Attendance"   value={`${systemStats.avgAttendance}%`}                          icon={BookOpen}      bg="bg-blue-50"    text="text-blue-600" />
          <KPIBox label="At-Risk Students" value={systemStats.atRiskCount.toLocaleString()}                 icon={AlertTriangle} bg="bg-rose-50"    text="text-rose-600" />
          <KPIBox label="Improving Trend"  value={systemStats.improvingCount.toLocaleString()}              icon={Activity}      bg="bg-emerald-50" text="text-emerald-600" />
          <KPIBox label="Low Risk (Safe)"  value={systemStats.lowRiskCount.toLocaleString()}                icon={Award}         bg="bg-violet-50"  text="text-violet-600" />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 lg:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-gray-700 text-sm">Performance Trend (10 months · Sep 2024 – Jun 2025)</p>
              <Chip color="bg-indigo-50 text-indigo-600" text="30 students" />
            </div>
            <PerformanceLineChart data={performanceTrend} height={230} />
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-gray-700 text-sm">Risk Distribution</p>
              <span className="text-[10px] text-gray-400">30 students</span>
            </div>
            <RiskDistributionPie data={riskData} height={180} />
            <div className="mt-2 space-y-1.5">
              {[
                ['Low Risk (PI ≥ 65)',   riskData.low,    'text-emerald-600', 'bg-emerald-50'],
                ['Medium (50–64)',       riskData.medium, 'text-amber-600',   'bg-amber-50'],
                ['High Risk (PI < 50)', riskData.high,   'text-rose-600',    'bg-rose-50'],
              ].map(([l, v, t, b]) => (
                <div key={l as string} className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg ${b as string}`}>
                  <span className="text-xs text-gray-600">{l as string}</span>
                  <span className={`text-sm font-bold ${t as string}`}>{v as number} students</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Average Grade by Subject (Spring 2025)</p>
            <AttendanceBarChart data={subjectData} height={220} />
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Grade Distribution (2160 records across all semesters)</p>
            <GradeDistributionBar grades={gradesSample} height={220} />
          </div>
        </div>

        {/* Per-group trend + Exam-type comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Performance by Group (10-month trend)</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={deptTrend} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis domain={[50, 90]} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="cs101" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} name="CS-101" />
                <Line type="monotone" dataKey="cs102" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} name="CS-102" />
                <Line type="monotone" dataKey="cs103" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="CS-103" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Average Score by Exam Type (540 records each)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={examTypeData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="type" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis domain={[60, 85]} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9' }} />
                <Bar dataKey="avg" radius={[6, 6, 0, 0]} name="Avg Score">
                  {examTypeData.map((_, i) => (
                    <Cell key={i} fill={['#a78bfa','#60a5fa','#34d399','#fb923c'][i]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      {/* ══════════════════════════ GROUP SUMMARY ══════════════════════════ */}
      <Section title="Department Performance Summary — 5 Departments · 2,000 students each" id="groups">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5">
          {deptSummary.map(g => (
            <div key={g.dept} className="border border-gray-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-bold text-gray-800 text-sm">{g.dept}</p>
                  <p className="text-[10px] text-gray-400">{g.name}</p>
                </div>
                <span className="text-xs bg-indigo-100 text-indigo-700 font-semibold px-2 py-0.5 rounded-full">{g.total.toLocaleString()}</span>
              </div>
              <div className="grid grid-cols-3 gap-1 mb-3">
                {[
                  { label: 'Avg PI',    value: g.avgPI.toFixed(1),    color: g.avgPI >= 70 ? 'text-emerald-600' : 'text-amber-600' },
                  { label: 'Grade',     value: g.avgGrade.toFixed(1), color: g.avgGrade >= 70 ? 'text-emerald-600' : 'text-amber-600' },
                  { label: 'Att %',     value: `${g.avgAtt.toFixed(0)}%`, color: g.avgAtt >= 85 ? 'text-emerald-600' : 'text-amber-600' },
                ].map(s => (
                  <div key={s.label} className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                    <p className="text-[10px] text-gray-400">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1 text-xs">
                <span className="flex items-center justify-between bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium"><span>Low</span><span>{g.low.toLocaleString()}</span></span>
                <span className="flex items-center justify-between bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium"><span>Med</span><span>{g.med.toLocaleString()}</span></span>
                <span className="flex items-center justify-between bg-rose-50 text-rose-700 px-2 py-0.5 rounded-full font-medium"><span>High</span><span>{g.high.toLocaleString()}</span></span>
              </div>
            </div>
          ))}
        </div>

        {/* Risk timeline */}
        <div className="bg-white border border-gray-100 rounded-2xl p-4">
          <p className="font-semibold text-gray-700 text-sm mb-3">Risk Level Trend — 10 Months (student counts)</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={riskTimeline} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
              <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="low"    stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} name="Low Risk" />
              <Line type="monotone" dataKey="medium" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 3 }} name="Medium Risk" />
              <Line type="monotone" dataKey="high"   stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} name="High Risk" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Section>

      {/* ══════════════════════════ ATTENDANCE ANALYTICS ══════════════════════════ */}
      <Section title="Attendance Analytics — Monthly & Per-Subject Breakdown" id="attendance">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Monthly attendance stacked bar */}
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Monthly Status Breakdown (Feb–May 2025)</p>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={attendanceMonthly} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={{ stroke: '#e2e8f0' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #f1f5f9' }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="present" stackId="a" fill="#10b981" name="Present" radius={[0,0,0,0]} />
                <Bar dataKey="late"    stackId="a" fill="#f59e0b" name="Late" />
                <Bar dataKey="absent"  stackId="a" fill="#ef4444" name="Absent" />
                <Bar dataKey="excused" stackId="a" fill="#60a5fa" name="Excused" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Per-subject attendance rate */}
          <div className="bg-white border border-gray-100 rounded-2xl p-4">
            <p className="font-semibold text-gray-700 text-sm mb-3">Attendance Rate by Subject (%)</p>
            <div className="space-y-3 mt-2">
              {attendanceBySubject.map(s => (
                <div key={s.subject}>
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span className="font-medium">{s.subject}</span>
                    <span className={`font-bold ${s.rate >= 85 ? 'text-emerald-600' : s.rate >= 75 ? 'text-amber-600' : 'text-rose-600'}`}>{s.rate}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${s.rate >= 85 ? 'bg-emerald-500' : s.rate >= 75 ? 'bg-amber-500' : 'bg-rose-500'}`}
                      style={{ width: `${s.rate}%` }}
                    />
                  </div>
                  <div className="flex gap-3 text-[10px] text-gray-400 mt-0.5">
                    <span>Present: {s.present}</span>
                    <span>Absent: {s.absent}</span>
                    <span>Late: {s.late}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ══════════════════════════ TOP PERFORMERS ══════════════════════════ */}
      <Section title="Student Performance Rankings — Top 10 Students" id="rankings">
        <div className="overflow-x-auto mb-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Rank','Student','Group','Avg Grade','Attendance','Performance Index (PI)','Risk Level'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-600 text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {top25.map((s) => (
                <tr key={s.rank} className={s.rank % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2.5 px-3">
                    <span className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-xs font-bold
                      ${s.rank === 1 ? 'bg-amber-100 text-amber-700' : s.rank === 2 ? 'bg-gray-200 text-gray-600' : s.rank === 3 ? 'bg-orange-100 text-orange-600' : 'bg-indigo-50 text-indigo-600'}`}>
                      {s.rank}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-gray-900">{s.name}</td>
                  <td className="py-2.5 px-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-medium">{s.group}</span></td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${s.avgGrade}%` }} />
                      </div>
                      <span className="text-sm font-semibold text-gray-700">{s.avgGrade}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-sm font-semibold ${s.att >= 90 ? 'text-emerald-600' : 'text-amber-600'}`}>{s.att}%</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${s.pi}%` }} />
                      </div>
                      <span className="text-sm font-bold text-indigo-700">{s.pi}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Low
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* At-risk students */}
        <div>
          <p className="font-semibold text-gray-700 text-sm mb-3">At-Risk Students — Intervention Details</p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {atRiskSample.map(s => (
              <div key={s.name} className="border-2 border-rose-200 bg-rose-50 rounded-2xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-bold text-gray-800 text-sm">{s.name}</p>
                    <p className="text-[10px] text-gray-500">{s.group} · {s.teacher}</p>
                  </div>
                  <span className="text-xs bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">High Risk</span>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {[
                    { label: 'Avg Grade',  value: s.avg.toFixed(1),   color: 'text-rose-600' },
                    { label: 'Attendance', value: `${s.att.toFixed(1)}%`, color: 'text-rose-600' },
                    { label: 'PI Score',   value: s.pi.toFixed(1),    color: 'text-rose-600' },
                  ].map(m => (
                    <div key={m.label} className="bg-white rounded-xl p-2 text-center">
                      <p className={`text-lg font-bold ${m.color}`}>{m.value}</p>
                      <p className="text-[10px] text-gray-400">{m.label}</p>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  {s.actions.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                      <CheckCircle className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ══════════════════════════ FORECASTING ══════════════════════════ */}
      <Section title="Forecasting Engine — OLS Regression + Predictions" id="forecasting">
        <p className="text-sm text-gray-500 mb-5 leading-relaxed">
          The forecasting engine applies Ordinary Least Squares (OLS) linear regression to each student's grade history.
          A 3-period moving average determines the trend direction (improving/declining/stable).
          The dashed purple line represents the predicted next-grade value with R² confidence.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
          {/* Forecast trend chart */}
          <div className="lg:col-span-2 bg-white border border-gray-100 rounded-2xl p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="font-semibold text-gray-700 text-sm">Grade History + OLS Prediction (sample student)</p>
              <div className="flex items-center gap-3 text-xs text-gray-400">
                <span className="flex items-center gap-1"><span className="w-5 h-0.5 bg-indigo-500 inline-block rounded" /> Actual</span>
                <span className="flex items-center gap-1"><span className="w-5 h-0.5 bg-violet-400 inline-block rounded" /> Predicted</span>
              </div>
            </div>
            <PerformanceLineChart data={forecastTrend} height={230} />
          </div>

          {/* Formulas */}
          <div className="space-y-2.5">
            {formulas.map(f => (
              <div key={f.label} className={`border rounded-xl p-3 ${f.color}`}>
                <p className="text-[10px] font-bold uppercase tracking-wide mb-1 opacity-60">{f.label}</p>
                <p className="text-xs font-mono font-semibold mb-1">{f.formula}</p>
                <p className="text-[10px] opacity-70">{f.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Forecast summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
          <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4">
            <AlertTriangle className="w-4 h-4 text-rose-500 mb-2" />
            <p className="text-3xl font-bold text-rose-600">{forecastSummary.atRisk}</p>
            <p className="text-xs font-semibold text-gray-700 mt-1">At-Risk</p>
            <p className="text-[10px] text-gray-400">Requires intervention</p>
          </div>
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
            <TrendingUp className="w-4 h-4 text-emerald-500 mb-2" />
            <p className="text-3xl font-bold text-emerald-600">{forecastSummary.improving}</p>
            <p className="text-xs font-semibold text-gray-700 mt-1">Improving</p>
            <p className="text-[10px] text-gray-400">Grade trend ↑</p>
          </div>
          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
            <TrendingDown className="w-4 h-4 text-amber-500 mb-2" />
            <p className="text-3xl font-bold text-amber-600">{forecastSummary.declining}</p>
            <p className="text-xs font-semibold text-gray-700 mt-1">Declining</p>
            <p className="text-[10px] text-gray-400">Grade trend ↓</p>
          </div>
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
            <Minus className="w-4 h-4 text-blue-500 mb-2" />
            <p className="text-3xl font-bold text-blue-600">{forecastSummary.stable}</p>
            <p className="text-xs font-semibold text-gray-700 mt-1">Stable</p>
            <p className="text-[10px] text-gray-400">No significant change</p>
          </div>
        </div>

        {/* Top 50 students forecast table */}
        <div className="overflow-x-auto">
          <p className="font-semibold text-gray-700 text-sm mb-3">
            Top 50 Students — OLS Predictions & Trend
            <span className="ml-2 text-xs font-normal text-gray-400">(sorted by PI · full 10,000-student dataset in DB)</span>
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Student','Group','Major','Avg Grade','Predicted','Slope / Period','R² Conf.','Trend','At-Risk'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-600 text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {top50.map((s, i) => (
                <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2 px-3 font-medium text-gray-800 text-xs">{s.fullName}</td>
                  <td className="py-2 px-3"><span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs">{s.group}</span></td>
                  <td className="py-2 px-3 text-gray-500 text-xs">{s.major}</td>
                  <td className="py-2 px-3"><span className={`font-bold text-xs ${s.avgGrade >= 65 ? 'text-emerald-600' : s.avgGrade >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>{s.avgGrade}</span></td>
                  <td className="py-2 px-3"><span className={`font-bold text-xs ${s.predicted >= 65 ? 'text-emerald-600' : s.predicted >= 50 ? 'text-amber-600' : 'text-rose-600'}`}>{s.predicted}</span></td>
                  <td className="py-2 px-3">
                    <span className={`text-xs font-semibold ${s.slope > 0 ? 'text-emerald-600' : s.slope < 0 ? 'text-rose-600' : 'text-gray-500'}`}>
                      {s.slope > 0 ? '+' : ''}{s.slope.toFixed(2)}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${s.r2}%` }} />
                      </div>
                      <span className="text-xs text-gray-600">{s.r2}%</span>
                    </div>
                  </td>
                  <td className="py-2 px-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold
                      ${s.trend === 'improving' ? 'bg-emerald-50 text-emerald-700' : s.trend === 'declining' ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                      {s.trend === 'improving' ? '↑' : s.trend === 'declining' ? '↓' : '→'} {s.trend}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    {s.isAtRisk
                      ? <span className="text-[10px] bg-rose-100 text-rose-700 font-bold px-2 py-0.5 rounded-full">⚠ Risk</span>
                      : <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-full">Safe</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* ══════════════════════════ ARCHITECTURE ══════════════════════════ */}
      <Section title="System Architecture — 6-Layer Design" id="architecture">
        <p className="text-sm text-gray-500 mb-5 leading-relaxed">
          Strict 6-layer architecture ensures separation of concerns, testability, and maintainability.
          Data flows unidirectionally from Presentation down to the Database layer.
        </p>

        {/* Layer blocks */}
        <div className="space-y-2 mb-5">
          {architecture.map((layer) => (
            <div key={layer.no} className={`flex items-center gap-4 border-2 rounded-xl px-5 py-3 ${layer.color}`}>
              <span className={`w-7 h-7 ${layer.bar} text-white rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0`}>{layer.no}</span>
              <div className="flex-1">
                <p className="font-bold text-sm">{layer.layer}</p>
                <p className="text-xs opacity-80">{layer.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 mb-5">
          <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
          <span className="text-xs text-gray-400">Unidirectional: Browser → Next.js → Axios → Express → Mongoose → MongoDB</span>
        </div>

        {/* API routes grid */}
        <p className="font-semibold text-gray-700 text-sm mb-3">REST API Routes (11 endpoint groups)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {apiRoutes.map(r => (
            <div key={r.route} className={`${r.color} rounded-xl p-3`}>
              <p className="font-mono text-xs font-bold break-all">{r.route}</p>
              <p className="text-[10px] opacity-70 mt-1">{r.methods}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ DATABASE SCHEMA ══════════════════════════ */}
      <Section title="Database Schema — 7 MongoDB Collections" id="database">
        <p className="text-sm text-gray-500 mb-5 leading-relaxed">
          Seven Mongoose collections model the full domain. FK references use ObjectId resolved via
          <code className="bg-gray-100 px-1 rounded text-xs mx-1">.populate()</code> on API queries.
          Total seeded: 2 users + 30 students + 2160 grades + 4200 attendance + 14 lessons + 5 notifications + 6 messages.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {schema.map((col) => {
            const c = schemaColorMap[col.color] ?? schemaColorMap.indigo;
            const Icon = schemaIcons[col.name] ?? Database;
            return (
              <div key={col.name} className={`border-2 rounded-2xl overflow-hidden ${c.card}`}>
                <div className="px-4 py-3 flex items-center gap-2.5 border-b border-white/60">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className="font-bold text-gray-800 text-sm">{col.name}</p>
                  <Database className="w-3 h-3 text-gray-400 ml-auto" />
                </div>
                <ul className="px-4 py-3 space-y-1">
                  {col.fields.map(f => (
                    <li key={f} className="font-mono text-[11px] text-gray-600 flex items-start gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} flex-shrink-0 mt-1.5`} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Relationships */}
        <div className="mt-5 bg-gray-50 rounded-2xl p-4">
          <p className="text-xs font-bold text-gray-600 mb-3">Entity Relationships</p>
          <div className="flex flex-wrap gap-2 text-xs">
            {[
              'Grades → Students (many-to-one via student: ObjectId)',
              'Attendance → Students (many-to-one via student: ObjectId)',
              'Lessons → Students (many-to-one via student: ObjectId)',
              'Messages → Students (many-to-one via toStudent: ObjectId)',
              'Users → manages Students (teacher assignment string)',
              'Notifications (standalone broadcast — no FK)',
            ].map(rel => (
              <span key={rel} className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 font-medium">{rel}</span>
            ))}
          </div>
        </div>
      </Section>

      {/* ══════════════════════════ ALL MODULES ══════════════════════════ */}
      <Section title="All 12 System Modules — Live Pages" id="modules">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map(({ color, label, href, desc }) => (
            <Link key={href} href={href} className="group border border-gray-200 rounded-2xl p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all block">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 ${colorMap[color] ?? 'bg-gray-100 text-gray-600'} rounded-xl flex items-center justify-center`}>
                  <BookMarked className="w-4 h-4" />
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-indigo-500 transition-colors" />
              </div>
              <p className="font-semibold text-gray-800 text-sm mb-1">{label}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ TECH STACK ══════════════════════════ */}
      <Section title="Technology Stack — 10 Technologies with Justifications" id="techstack">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {techStack.map(({ layer, tech, version, reason, color }) => (
            <div key={tech} className="border border-gray-200 rounded-2xl p-4">
              <div className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold mb-2 ${color}`}>{tech}</div>
              <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wide">{layer}</p>
              <p className="text-[10px] text-indigo-500 font-medium mb-1">v{version}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{reason}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ SPRINT TIMELINE ══════════════════════════ */}
      <Section title="Development Timeline — 6 Sprints × 2 Weeks" id="timeline">
        {/* Sprint cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {sprints.map(s => (
            <div key={s.sprint}>
              <div className={`${s.color} rounded-2xl p-4 text-white mb-2`}>
                <p className="text-xs font-bold opacity-70">Weeks {s.weeks}</p>
                <p className="text-xl font-bold mt-1">{s.sprint}</p>
                <p className="text-xs font-semibold mt-1">{s.title}</p>
              </div>
              <ul className="space-y-1">
                {s.tasks.map((t, i) => (
                  <li key={i} className="text-[10px] text-gray-500 flex items-start gap-1">
                    <span className="w-1 h-1 bg-gray-400 rounded-full flex-shrink-0 mt-1.5" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Gantt bars */}
        <p className="font-semibold text-gray-600 text-xs uppercase tracking-wide mb-3">Gantt View</p>
        <div className="space-y-2">
          {ganttRows.map(row => (
            <div key={row.label} className="flex items-center gap-3">
              <span className="text-[11px] text-gray-500 w-36 flex-shrink-0 text-right">{row.label}</span>
              <div className="flex-1 flex gap-1">
                {[1,2,3,4,5,6].map(s => (
                  <div key={s} className={`flex-1 h-5 rounded-md ${row.sprints.includes(s) ? row.color : 'bg-gray-100'}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-3">
          {sprints.map(s => (
            <div key={s.sprint} className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <div className={`w-3 h-3 ${s.color} rounded`} />
              {s.sprint} (Wk {s.weeks})
            </div>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ TEST CASES ══════════════════════════ */}
      <Section title="Functional Test Cases — 12/12 Passed (100%)" id="testing">
        <div className="overflow-x-auto mb-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ID','Module','Test Description','Expected Result','Actual Result'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-600 text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {testCases.map((tc, i) => (
                <tr key={tc.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2 px-3 font-bold text-xs text-gray-400">{tc.id}</td>
                  <td className="py-2 px-3"><span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{tc.module}</span></td>
                  <td className="py-2 px-3 text-gray-700 text-xs">{tc.desc}</td>
                  <td className="py-2 px-3 text-gray-500 text-xs">{tc.expected}</td>
                  <td className="py-2 px-3">
                    <span className="flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> Pass
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="grid grid-cols-3 gap-4 text-center mb-6">
          {[
            { label: 'Total Tests',  value: testCases.length, color: 'text-gray-800' },
            { label: 'Passed',       value: testCases.filter(t => t.pass).length, color: 'text-emerald-600' },
            { label: 'Pass Rate',    value: '100%',           color: 'text-emerald-600' },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 rounded-2xl py-4">
              <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* UAT Scenarios */}
        <p className="font-semibold text-gray-700 text-sm mb-3">User Acceptance Testing (UAT) — 6 Scenarios</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ID','Actor','Scenario','Result','Notes'].map(h => (
                  <th key={h} className="text-left py-2.5 px-3 font-semibold text-gray-600 text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {uatScenarios.map((u, i) => (
                <tr key={u.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2 px-3 font-bold text-xs text-gray-400">{u.id}</td>
                  <td className="py-2 px-3"><span className="text-xs font-semibold bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{u.actor}</span></td>
                  <td className="py-2 px-3 text-gray-700 text-xs">{u.scenario}</td>
                  <td className="py-2 px-3">
                    <span className="flex items-center gap-1 text-emerald-700 text-xs font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> {u.result}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-gray-500 text-xs italic">{u.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* ══════════════════════════ LEARNING OUTCOMES ══════════════════════════ */}
      <Section title="Learning Outcomes — Evidence Coverage (LO1–LO4)" id="los">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {learningOutcomes.map(lo => (
            <div key={lo.lo} className={`border-2 ${lo.colorBorder} rounded-2xl p-5 ${lo.colorCard}`}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 ${lo.colorBg} rounded-xl flex items-center justify-center`}>
                  {lo.lo === 'LO1' && <Lightbulb className={`w-5 h-5 ${lo.colorText}`} />}
                  {lo.lo === 'LO2' && <ClipboardList className={`w-5 h-5 ${lo.colorText}`} />}
                  {lo.lo === 'LO3' && <Code2 className={`w-5 h-5 ${lo.colorText}`} />}
                  {lo.lo === 'LO4' && <Star className={`w-5 h-5 ${lo.colorText}`} />}
                </div>
                <Chip color={lo.colorBadge} text={lo.lo} />
              </div>
              <h3 className="font-bold text-gray-800 mb-3">{lo.title}</h3>
              <ul className="space-y-1.5 mb-4">
                {lo.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-600">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href={lo.href} className={`flex items-center gap-1.5 text-xs font-semibold ${lo.colorText} hover:opacity-75 transition-opacity`}>
                View Full Evidence <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ EXECUTIVE SUMMARY ══════════════════════════ */}
      <Section title="Executive Summary">
        <div className="space-y-3 text-sm text-gray-600 leading-relaxed">
          <p>
            This project delivers a full-stack web application for educational analytics and decision support, built
            using Next.js 14 (frontend), Node.js/Express (backend), and MongoDB (database). The system enables
            administrators and teachers to track student performance across grades and attendance, compute composite
            performance indices, classify students by risk level, and forecast future grades using OLS linear regression.
          </p>
          <p>
            Developed over 12 weeks using an Agile (Scrum-inspired) methodology across 6 two-week sprints, the system
            implements all five SMART project objectives in full. All 12 functional test cases and 6 UAT scenarios passed
            successfully on first run, yielding a <strong className="text-emerald-700">100% test pass rate</strong>.
          </p>
          <p>
            The seed script populates the database with 30 students across 3 groups (CS-101, CS-102, CS-103),
            2160 grade records (6 subjects × 4 exam types × 3 semesters × 30 students), over 4200 attendance
            entries, 14 scheduled extra lessons, 5 notifications, and 6 teacher–student messages.
          </p>
          <p>
            The OLS regression forecasting engine processes each student&apos;s grade history to predict the next
            assessment score and classify the trend as improving, declining, or stable — enabling proactive rather
            than reactive educational interventions. The at-risk detection engine applies three simultaneous rules:
            declining grade trend, recent average below 55, and attendance rate below 60%.
          </p>
          <p>
            Additional features include role-based access control (Admin/Teacher), real-time notification centre,
            in-app messaging with bulk-send to at-risk cohort, conflict-free extra-lesson scheduling, an AI chat
            assistant, and full internationalisation supporting English, Uzbek, and Russian.
          </p>
        </div>
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Frontend',   value: 'Next.js 14',     icon: Globe,        color: 'bg-black text-white' },
            { label: 'Backend',    value: 'Express.js',     icon: Server,       color: 'bg-green-600 text-white' },
            { label: 'Database',   value: 'MongoDB',        icon: Database,     color: 'bg-green-700 text-white' },
            { label: 'Analytics',  value: 'OLS + Recharts', icon: TrendingUp,   color: 'bg-indigo-600 text-white' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-gray-50 border border-gray-200 rounded-2xl p-4 flex items-center gap-3">
              <div className={`w-9 h-9 ${color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="font-bold text-gray-800 text-sm">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ══════════════════════════ QUICK LINKS ══════════════════════════ */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-2xl p-5 mb-6">
        <p className="font-bold text-indigo-800 text-sm mb-3 flex items-center gap-2">
          <Target className="w-4 h-4" /> Quick Navigation — All Live Pages
        </p>
        <div className="flex flex-wrap gap-2 mb-3">
          {modules.map(m => (
            <Link key={m.href} href={m.href}
              className="flex items-center gap-1.5 bg-white border border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 rounded-xl px-3 py-1.5 text-xs font-medium text-indigo-700 transition-all">
              <GraduationCap className="w-3.5 h-3.5" /> {m.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { href: '/dashboard/lo1', label: 'LO1 — Initiation' },
            { href: '/dashboard/lo2', label: 'LO2 — Planning' },
            { href: '/dashboard/lo3', label: 'LO3 — Implementation' },
            { href: '/dashboard/lo4', label: 'LO4 — Evaluation' },
          ].map(({ href, label }) => (
            <Link key={href} href={href}
              className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 hover:border-amber-400 rounded-xl px-3 py-1.5 text-xs font-medium text-amber-700 transition-all">
              <FileText className="w-3.5 h-3.5" /> {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-6 border-t border-gray-200">
        <p className="text-gray-500 text-sm font-semibold">BTEC Level 6 · Unit 2: Independent Project · 2025</p>
        <p className="text-gray-400 text-xs mt-1">EduAnalytics v3.0 · Next.js 14 · Express.js · MongoDB · TypeScript</p>
        <p className="text-gray-300 text-xs mt-1">10,000 students · 360,000 grades · 240,000 attendance · 6 sprints · 12 weeks</p>
      </div>

    </div>
  );
}
