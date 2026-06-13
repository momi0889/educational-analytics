'use client';
import { ClipboardList, CheckCircle, AlertTriangle, Calendar } from 'lucide-react';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
    <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">{title}</h2>
    {children}
  </div>
);

const Badge = ({ color, text }: { color: string; text: string }) => (
  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{text}</span>
);

export default function LO2Page() {
  const functionalReqs = [
    { id: 'FR01', description: 'System shall allow admin to add, edit, delete and view students', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR02', description: 'System shall record grades per student per subject', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR03', description: 'System shall record attendance per student per subject', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR04', description: 'System shall compute Performance Index = 0.7×grade + 0.3×attendance', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR05', description: 'System shall classify students as Low / Needs Attention / High Risk', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR06', description: 'System shall apply OLS regression on grade history to forecast next grade', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR07', description: 'System shall display 3-period moving average trend', priority: 'Should Have', status: 'Implemented' },
    { id: 'FR08', description: 'System shall provide a dashboard with 6 KPI cards and 4 charts', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR09', description: 'System shall support JWT-authenticated login with Admin and Teacher roles', priority: 'Must Have', status: 'Implemented' },
    { id: 'FR10', description: 'System shall allow scheduling extra lessons for at-risk students', priority: 'Should Have', status: 'Implemented' },
    { id: 'FR11', description: 'System shall send in-app notifications for risk detections', priority: 'Should Have', status: 'Implemented' },
    { id: 'FR12', description: 'System shall support English, Uzbek and Russian UI languages', priority: 'Could Have', status: 'Implemented' },
  ];

  const nonFunctionalReqs = [
    { id: 'NFR01', category: 'Performance', description: 'API responses shall complete within 500ms for datasets up to 200 students' },
    { id: 'NFR02', category: 'Security', description: 'All routes except /auth shall require a valid JWT Bearer token' },
    { id: 'NFR03', category: 'Usability', description: 'UI shall be responsive and usable on desktop screens ≥1024px' },
    { id: 'NFR04', category: 'Reliability', description: 'System shall handle MongoDB connection loss gracefully with error messages' },
    { id: 'NFR05', category: 'Maintainability', description: 'Codebase shall follow RESTful conventions with separate route/controller/model layers' },
    { id: 'NFR06', category: 'Scalability', description: 'MongoDB schema shall support at least 1,000 student records without redesign' },
  ];

  const risks = [
    { id: 'R01', risk: 'MongoDB Atlas connectivity failure in demo environment', likelihood: 'Medium', impact: 'High', mitigation: 'Use local MongoDB fallback; seed data pre-loaded in .env', status: 'Mitigated' },
    { id: 'R02', risk: 'OLS regression inaccurate with sparse grade data (<3 entries)', likelihood: 'High', impact: 'Medium', mitigation: 'Show "Insufficient data" message when n<3; fall back to moving average', status: 'Mitigated' },
    { id: 'R03', risk: 'JWT token expiry causing unexpected logout during demo', likelihood: 'Low', impact: 'Medium', mitigation: 'Set token expiry to 7 days for demonstration; auto-login implemented', status: 'Mitigated' },
    { id: 'R04', risk: 'Scope creep extending timeline beyond 12 weeks', likelihood: 'Medium', impact: 'High', mitigation: 'Strict MoSCoW prioritisation; "Could Have" features deferred to backlog', status: 'Mitigated' },
    { id: 'R05', risk: 'CORS errors between Next.js frontend and Express backend', likelihood: 'Medium', impact: 'Medium', mitigation: 'CORS middleware configured with CLIENT_URL env variable', status: 'Mitigated' },
  ];

  const sprints = [
    { sprint: 'Sprint 1', weeks: 'Weeks 1–2', focus: 'Project setup, DB schema, JWT auth, seed data', deliverable: 'Working login & auth middleware' },
    { sprint: 'Sprint 2', weeks: 'Weeks 3–4', focus: 'Student CRUD, Grade & Attendance APIs, basic UI', deliverable: 'Full CRUD module with tables' },
    { sprint: 'Sprint 3', weeks: 'Weeks 5–6', focus: 'Performance Index engine, Risk scoring, Analytics API', deliverable: 'Analytics page with charts' },
    { sprint: 'Sprint 4', weeks: 'Weeks 7–8', focus: 'OLS regression, moving average, forecasting page', deliverable: 'Forecasting dashboard' },
    { sprint: 'Sprint 5', weeks: 'Weeks 9–10', focus: 'Risk management, scheduling, notifications, messaging', deliverable: 'Risk & communication modules' },
    { sprint: 'Sprint 6', weeks: 'Weeks 11–12', focus: 'i18n, settings, UI polish, testing, documentation', deliverable: 'Final production build + report' },
  ];

  const moscowColors: Record<string, string> = {
    'Must Have': 'bg-red-100 text-red-700',
    'Should Have': 'bg-orange-100 text-orange-700',
    'Could Have': 'bg-blue-100 text-blue-700',
    'Won\'t Have': 'bg-gray-100 text-gray-600',
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center">
          <ClipboardList className="w-6 h-6 text-blue-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge color="bg-blue-100 text-blue-700" text="LO2" />
            <Badge color="bg-gray-100 text-gray-600" text="BTEC Level 6 · Unit 2" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Project Planning</h1>
          <p className="text-gray-500 text-sm">Be able to plan a project</p>
        </div>
      </div>

      {/* Methodology */}
      <Section title="1. Development Methodology">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
              <p className="text-sm font-bold text-blue-800 mb-1">Chosen: Agile (Scrum-inspired)</p>
              <p className="text-sm text-blue-700">6 two-week sprints with defined deliverables, sprint reviews, and backlog refinement.</p>
            </div>
            <h3 className="font-semibold text-gray-700 text-sm mb-2">Justification</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              {[
                'Requirements evolved during development as analytics complexity grew',
                'Iterative delivery allowed early testing of core CRUD before building on top',
                'Sprint backlog enabled MoSCoW prioritisation to manage scope',
                'Flexibility to add i18n and notifications in later sprints without redesign',
              ].map((p, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-700 text-sm mb-3">Why Not Waterfall?</h3>
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 space-y-2">
              <p>Waterfall requires all requirements fixed upfront. For an analytics system where forecasting algorithm requirements emerged mid-project, this would have caused significant rework.</p>
              <p>Agile allowed the forecasting module to be designed iteratively after the grade data model was validated in Sprint 2.</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Sprint Timeline */}
      <Section title="2. Project Timeline (Sprint Plan)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Sprint', 'Period', 'Focus Area', 'Sprint Deliverable'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sprints.map((s, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{s.sprint}</span>
                  </td>
                  <td className="py-2.5 px-3 text-gray-500 whitespace-nowrap">{s.weeks}</td>
                  <td className="py-2.5 px-3 text-gray-700">{s.focus}</td>
                  <td className="py-2.5 px-3 text-green-700 font-medium">{s.deliverable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex gap-2 flex-wrap">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            Total duration: 12 weeks · 6 sprints · 2 weeks each
          </div>
        </div>
      </Section>

      {/* Functional Requirements */}
      <Section title="3. Functional Requirements (MoSCoW)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ID', 'Requirement', 'Priority', 'Status'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {functionalReqs.map((r, i) => (
                <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2 px-3 font-bold text-indigo-600 text-xs">{r.id}</td>
                  <td className="py-2 px-3 text-gray-700">{r.description}</td>
                  <td className="py-2 px-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${moscowColors[r.priority]}`}>
                      {r.priority}
                    </span>
                  </td>
                  <td className="py-2 px-3">
                    <span className="flex items-center gap-1 text-green-700 text-xs font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Non-Functional Requirements */}
      <Section title="4. Non-Functional Requirements">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {nonFunctionalReqs.map(r => (
            <div key={r.id} className="border border-gray-200 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-gray-400">{r.id}</span>
                <span className="text-xs font-semibold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{r.category}</span>
              </div>
              <p className="text-sm text-gray-700">{r.description}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Risk Register */}
      <Section title="5. Risk Register">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['ID', 'Risk', 'Likelihood', 'Impact', 'Mitigation Strategy', 'Status'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {risks.map((r, i) => (
                <tr key={r.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2.5 px-3 font-bold text-gray-500 text-xs">{r.id}</td>
                  <td className="py-2.5 px-3 text-gray-700 max-w-xs">{r.risk}</td>
                  <td className="py-2.5 px-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.likelihood === 'High' ? 'bg-red-100 text-red-700' : r.likelihood === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {r.likelihood}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${r.impact === 'High' ? 'bg-red-100 text-red-700' : r.impact === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                      {r.impact}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-gray-600 max-w-xs">{r.mitigation}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* LO Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-5 h-5 text-blue-600" />
          <h3 className="font-bold text-blue-800">LO2 Evidence Summary</h3>
        </div>
        <p className="text-sm text-blue-700">
          This page demonstrates LO2 compliance: Agile methodology with justification, a 6-sprint project timeline,
          12 functional requirements with MoSCoW prioritisation, 6 non-functional requirements, and a complete risk
          register with mitigation strategies — all required for planning a BTEC Level 6 independent project.
        </p>
      </div>
    </div>
  );
}
