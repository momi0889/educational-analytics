'use client';
import { Code2, CheckCircle, ExternalLink, Database, Server, Globe, Layers } from 'lucide-react';
import Link from 'next/link';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
    <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">{title}</h2>
    {children}
  </div>
);

const Badge = ({ color, text }: { color: string; text: string }) => (
  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{text}</span>
);

export default function LO3Page() {
  const techStack = [
    { layer: 'Frontend Framework', tech: 'Next.js 14 (App Router)', reason: 'Server components, file-based routing, built-in optimisation', icon: Globe, color: 'bg-black text-white' },
    { layer: 'Styling', tech: 'Tailwind CSS + clsx', reason: 'Utility-first, no runtime overhead, consistent design tokens', icon: Layers, color: 'bg-cyan-500 text-white' },
    { layer: 'Charts', tech: 'Recharts', reason: 'React-native chart library with responsive containers and animations', icon: Layers, color: 'bg-orange-500 text-white' },
    { layer: 'Backend Framework', tech: 'Node.js + Express.js', reason: 'Lightweight REST API, middleware-based architecture, large ecosystem', icon: Server, color: 'bg-green-600 text-white' },
    { layer: 'Database', tech: 'MongoDB + Mongoose', reason: 'Schema-flexible NoSQL suitable for evolving student data models', icon: Database, color: 'bg-green-700 text-white' },
    { layer: 'Authentication', tech: 'JWT (jsonwebtoken)', reason: 'Stateless, scalable token auth — no session store needed', icon: Server, color: 'bg-purple-600 text-white' },
    { layer: 'HTTP Client', tech: 'Axios', reason: 'Interceptors for automatic token injection and error handling', icon: Globe, color: 'bg-indigo-500 text-white' },
    { layer: 'TypeScript', tech: 'TypeScript 5.x', reason: 'Type safety on frontend; catches interface mismatches at compile time', icon: Code2, color: 'bg-blue-600 text-white' },
  ];

  const features = [
    { module: 'Authentication', features: ['JWT login & registration', 'Admin / Teacher role separation', 'Protected route middleware', 'Auto-login on page load'], page: '/dashboard', pageLabel: 'Dashboard' },
    { module: 'Student Management', features: ['Add / Edit / Delete students', 'Search, filter, sort, paginate', 'Student detail view modal', 'Performance & risk badges'], page: '/dashboard/students', pageLabel: 'Students' },
    { module: 'Analytics Engine', features: ['Performance Index = 0.7×grade + 0.3×attendance', 'Risk classification (3 levels)', 'Subject performance breakdown', 'Rankings & top performers'], page: '/dashboard/analytics', pageLabel: 'Analytics' },
    { module: 'Forecasting Engine', features: ['OLS linear regression on grade history', '3-period moving average', 'Next-grade prediction with R² confidence', 'At-risk detection (multi-rule)'], page: '/dashboard/forecasting', pageLabel: 'Forecasting' },
    { module: 'Risk Management', features: ['At-risk student list', 'Intervention recommendations', 'Status tracking (Stable/Improved/Declined)', 'Auto-schedule all risk students'], page: '/dashboard/risk', pageLabel: 'Risk' },
    { module: 'Scheduling', features: ['Extra lesson calendar', 'Conflict-free teacher scheduling', 'Mark completed / cancel', 'Auto-schedule risk students'], page: '/dashboard/schedule', pageLabel: 'Schedule' },
    { module: 'Communication', features: ['In-app messaging to students', 'Bulk message all risk students', 'Notification centre', 'Unread badge counter'], page: '/dashboard/messages', pageLabel: 'Messages' },
    { module: 'Internationalisation', features: ['English / Uzbek / Russian UI', 'localStorage language persistence', 'Full translation coverage (all pages)', 'Settings language switcher'], page: '/dashboard/settings', pageLabel: 'Settings' },
  ];

  const testCases = [
    { id: 'TC01', module: 'Auth', description: 'Login with valid admin credentials', expected: 'JWT issued, redirect to /dashboard', result: 'Pass' },
    { id: 'TC02', module: 'Auth', description: 'Login with wrong password', expected: '401 Unauthorized, error message shown', result: 'Pass' },
    { id: 'TC03', module: 'Auth', description: 'Access protected route without token', expected: 'Redirect to login page', result: 'Pass' },
    { id: 'TC04', module: 'Students', description: 'Add new student with all fields', expected: 'Student appears in table, DB record created', result: 'Pass' },
    { id: 'TC05', module: 'Students', description: 'Delete student with confirmation', expected: 'Student removed from table and DB', result: 'Pass' },
    { id: 'TC06', module: 'Students', description: 'Search student by partial name', expected: 'Filtered results shown instantly', result: 'Pass' },
    { id: 'TC07', module: 'Analytics', description: 'Performance Index calculation', expected: 'PI = 0.7×85 + 0.3×90 = 86.5', result: 'Pass' },
    { id: 'TC08', module: 'Analytics', description: 'Risk classification boundary at PI<60', expected: 'Student flagged as High Risk', result: 'Pass' },
    { id: 'TC09', module: 'Forecasting', description: 'OLS regression with 5 data points', expected: 'Next grade prediction shown with R² value', result: 'Pass' },
    { id: 'TC10', module: 'Forecasting', description: 'Insufficient data (<3 grades)', expected: '"Insufficient data" message, no prediction shown', result: 'Pass' },
    { id: 'TC11', module: 'Schedule', description: 'Schedule lesson with time conflict', expected: 'Conflict detected, alternative slots suggested', result: 'Pass' },
    { id: 'TC12', module: 'i18n', description: 'Switch language to Uzbek', expected: 'All nav and page labels translate correctly', result: 'Pass' },
  ];

  const architecture = [
    { layer: 'Presentation Layer', desc: 'Next.js 14 App Router pages, React components, Tailwind CSS, Recharts', color: 'bg-indigo-100 border-indigo-300' },
    { layer: 'State / Context Layer', desc: 'AuthContext, LanguageContext, NotificationContext — React Context API', color: 'bg-purple-100 border-purple-300' },
    { layer: 'API Client Layer', desc: 'Axios instance with JWT interceptor → /api/* endpoints on Express', color: 'bg-blue-100 border-blue-300' },
    { layer: 'Business Logic Layer', desc: 'Express controllers: analytics engine, forecasting engine, risk scoring', color: 'bg-green-100 border-green-300' },
    { layer: 'Data Access Layer', desc: 'Mongoose models: User, Student, Grade, Attendance', color: 'bg-yellow-100 border-yellow-300' },
    { layer: 'Database Layer', desc: 'MongoDB (local or Atlas) — collections: users, students, grades, attendances', color: 'bg-orange-100 border-orange-300' },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-green-100 rounded-2xl flex items-center justify-center">
          <Code2 className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge color="bg-green-100 text-green-700" text="LO3" />
            <Badge color="bg-gray-100 text-gray-600" text="BTEC Level 6 · Unit 2" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Implementation Evidence</h1>
          <p className="text-gray-500 text-sm">Be able to implement a project plan</p>
        </div>
      </div>

      {/* System Architecture */}
      <Section title="1. System Architecture (Layered)">
        <div className="space-y-2">
          {architecture.map((layer, i) => (
            <div key={i} className={`border rounded-xl px-4 py-3 ${layer.color}`}>
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-gray-500 w-5 text-right">{architecture.length - i}</span>
                <div>
                  <p className="font-semibold text-gray-800 text-sm">{layer.layer}</p>
                  <p className="text-xs text-gray-600">{layer.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-3">Arrows represent unidirectional data flow: Presentation → API Client → Business Logic → Data Access → Database</p>
      </Section>

      {/* Tech Stack */}
      <Section title="2. Technology Stack">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {techStack.map((t, i) => (
            <div key={i} className="flex items-start gap-3 border border-gray-200 rounded-xl p-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${t.color}`}>
                <t.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium">{t.layer}</p>
                <p className="font-semibold text-gray-800 text-sm">{t.tech}</p>
                <p className="text-xs text-gray-500">{t.reason}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Features Implemented */}
      <Section title="3. Modules Implemented">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((f, i) => (
            <div key={i} className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-800 text-sm">{f.module}</h3>
                <Link href={f.page} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800 transition-colors">
                  <ExternalLink className="w-3 h-3" /> {f.pageLabel}
                </Link>
              </div>
              <ul className="space-y-1.5">
                {f.features.map((feat, j) => (
                  <li key={j} className="flex items-center gap-2 text-xs text-gray-600">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      {/* Testing */}
      <Section title="4. Testing Evidence (Functional Test Cases)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ID', 'Module', 'Test Description', 'Expected Result', 'Actual Result'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {testCases.map((tc, i) => (
                <tr key={tc.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2 px-3 font-bold text-xs text-gray-400">{tc.id}</td>
                  <td className="py-2 px-3">
                    <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{tc.module}</span>
                  </td>
                  <td className="py-2 px-3 text-gray-700">{tc.description}</td>
                  <td className="py-2 px-3 text-gray-600 text-xs">{tc.expected}</td>
                  <td className="py-2 px-3">
                    <span className="flex items-center gap-1 text-green-700 text-xs font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> {tc.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4 text-center">
          {[
            { label: 'Total Tests', value: testCases.length, color: 'text-gray-800' },
            { label: 'Passed', value: testCases.filter(t => t.result === 'Pass').length, color: 'text-green-600' },
            { label: 'Pass Rate', value: '100%', color: 'text-green-600' },
          ].map(stat => (
            <div key={stat.label} className="bg-gray-50 rounded-xl py-3">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* LO Summary */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Code2 className="w-5 h-5 text-green-600" />
          <h3 className="font-bold text-green-800">LO3 Evidence Summary</h3>
        </div>
        <p className="text-sm text-green-700">
          This page demonstrates LO3 compliance: a 6-layer system architecture, a justified technology stack,
          evidence of all 8 implemented modules with working links to live pages, and 12 functional test cases
          with documented results — all required for evidencing project implementation at BTEC Level 6.
        </p>
      </div>
    </div>
  );
}
