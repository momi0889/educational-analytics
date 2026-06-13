'use client';
import { Lightbulb, Target, Users, CheckCircle, XCircle, Clock, DollarSign, Cpu } from 'lucide-react';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 mb-6">
    <h2 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-gray-100">{title}</h2>
    {children}
  </div>
);

const Badge = ({ color, text }: { color: string; text: string }) => (
  <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${color}`}>{text}</span>
);

export default function LO1Page() {
  const objectives = [
    { id: 'O1', text: 'Develop a web-based student performance tracking system', specific: true, measurable: true, achievable: true, relevant: true, timebound: true },
    { id: 'O2', text: 'Implement OLS linear regression for grade forecasting', specific: true, measurable: true, achievable: true, relevant: true, timebound: true },
    { id: 'O3', text: 'Build an at-risk detection engine with ≥85% accuracy', specific: true, measurable: true, achievable: true, relevant: true, timebound: true },
    { id: 'O4', text: 'Create interactive analytics dashboard with 6+ KPI cards', specific: true, measurable: true, achievable: true, relevant: true, timebound: true },
    { id: 'O5', text: 'Provide role-based access (Admin / Teacher)', specific: true, measurable: true, achievable: true, relevant: true, timebound: true },
  ];

  const stakeholders = [
    { name: 'System Administrator', role: 'Primary User', interest: 'Full system access, student management, analytics', influence: 'High', type: 'Internal' },
    { name: 'Teachers / Instructors', role: 'Secondary User', interest: 'View student grades, attendance, risk alerts', influence: 'Medium', type: 'Internal' },
    { name: 'Students', role: 'Subject of Data', interest: 'Performance improvement, fair assessment', influence: 'Low', type: 'Internal' },
    { name: 'Academic Management', role: 'Decision Maker', interest: 'Institutional analytics, outcome forecasting', influence: 'High', type: 'Internal' },
    { name: 'BTEC Assessor', role: 'Evaluator', interest: 'Project meets LO criteria, documentation quality', influence: 'High', type: 'External' },
  ];

  const inScope = [
    'Student CRUD operations (add, edit, delete, view)',
    'Grade and attendance recording per subject',
    'Performance Index calculation (0.7 × grade + 0.3 × attendance)',
    'Risk scoring: Low / Needs Attention / High Risk',
    'OLS linear regression grade forecasting',
    '3-period moving average trend analysis',
    'Interactive dashboard with charts and KPI cards',
    'JWT-based authentication with Admin/Teacher roles',
    'Extra lesson scheduling for at-risk students',
    'Real-time notifications and messaging system',
  ];

  const outScope = [
    'Mobile native application (iOS / Android)',
    'Integration with external LMS (Moodle, Canvas)',
    'Automated grade import from external systems',
    'Parent/guardian portal',
    'Financial management or fee tracking',
    'Video conferencing or live tutoring features',
  ];

  const feasibility = [
    {
      icon: Cpu, label: 'Technical Feasibility', color: 'text-blue-600 bg-blue-50',
      points: [
        'Next.js 14 and Node.js are widely supported, free, and well-documented',
        'MongoDB Atlas provides free-tier cloud database hosting',
        'OLS regression implemented in pure JavaScript — no ML library required',
        'JWT authentication is a proven, lightweight security standard',
      ],
      verdict: 'Feasible', verdictColor: 'bg-green-100 text-green-700',
    },
    {
      icon: DollarSign, label: 'Financial Feasibility', color: 'text-green-600 bg-green-50',
      points: [
        'All technologies are open-source and free to use',
        'MongoDB Atlas free tier (512 MB) sufficient for project scope',
        'Deployment via Vercel / Render free tiers',
        'No licensing fees for development tools (VS Code, Node.js)',
      ],
      verdict: 'Feasible', verdictColor: 'bg-green-100 text-green-700',
    },
    {
      icon: Clock, label: 'Time Feasibility', color: 'text-purple-600 bg-purple-50',
      points: [
        'Project planned across 12 weeks using Agile sprints',
        'Core CRUD modules deliverable in Sprint 1–2',
        'Analytics engine targeted for Sprint 3–4',
        'Forecasting and UI polish in Sprint 5–6',
      ],
      verdict: 'Feasible', verdictColor: 'bg-green-100 text-green-700',
    },
  ];

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center">
          <Lightbulb className="w-6 h-6 text-amber-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge color="bg-amber-100 text-amber-700" text="LO1" />
            <Badge color="bg-gray-100 text-gray-600" text="BTEC Level 6 · Unit 2" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Project Initiation</h1>
          <p className="text-gray-500 text-sm">Understand how to initiate a project</p>
        </div>
      </div>

      {/* Project Overview */}
      <Section title="1. Project Background & Context">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <p className="text-sm font-semibold text-amber-800 mb-1">Project Title</p>
          <p className="text-gray-800 font-medium">"Formation of an Analytical Indicator System to Support Forecasting-Based Decision-Making in the Educational Process"</p>
        </div>
        <p className="text-gray-600 text-sm leading-relaxed mb-3">
          Educational institutions face increasing challenges in monitoring student performance and identifying at-risk learners before it is too late to intervene. Traditional paper-based or spreadsheet approaches are insufficient for the volume and complexity of modern academic data.
        </p>
        <p className="text-gray-600 text-sm leading-relaxed">
          This project addresses the gap by building a full-stack web application that aggregates student grade and attendance data, computes a composite performance index, applies statistical forecasting to predict future performance, and flags at-risk students automatically — enabling timely, data-driven interventions.
        </p>
      </Section>

      {/* Problem Statement */}
      <Section title="2. Problem Statement">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Current Problem', text: 'No centralised system exists to track student grades, attendance, and risk simultaneously. Decisions rely on manual inspection.', color: 'border-l-red-400 bg-red-50' },
            { label: 'Impact', text: 'At-risk students are identified too late. Interventions are reactive, not proactive. Teacher workload is high.', color: 'border-l-orange-400 bg-orange-50' },
            { label: 'Proposed Solution', text: 'Automated analytics platform with forecasting, risk scoring, and intervention scheduling built into one dashboard.', color: 'border-l-green-400 bg-green-50' },
          ].map(item => (
            <div key={item.label} className={`border-l-4 ${item.color} rounded-r-xl p-4`}>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">{item.label}</p>
              <p className="text-sm text-gray-700">{item.text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Aims & Objectives */}
      <Section title="3. Aims & Objectives (SMART)">
        <p className="text-sm text-gray-500 mb-4">All objectives are Specific, Measurable, Achievable, Relevant, and Time-bound (12-week project timeline).</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left py-2 px-3 font-semibold text-gray-600">ID</th>
                <th className="text-left py-2 px-3 font-semibold text-gray-600">Objective</th>
                {['S','M','A','R','T'].map(l => (
                  <th key={l} className="text-center py-2 px-2 font-semibold text-gray-600 w-8">{l}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {objectives.map((obj, i) => (
                <tr key={obj.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2.5 px-3 font-bold text-indigo-600">{obj.id}</td>
                  <td className="py-2.5 px-3 text-gray-700">{obj.text}</td>
                  {[obj.specific, obj.measurable, obj.achievable, obj.relevant, obj.timebound].map((v, j) => (
                    <td key={j} className="text-center py-2.5 px-2">
                      {v ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-red-400 mx-auto" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Scope */}
      <Section title="4. Project Scope">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-bold text-green-700 flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4" /> In Scope
            </h3>
            <ul className="space-y-2">
              {inScope.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold text-red-600 flex items-center gap-2 mb-3">
              <XCircle className="w-4 h-4" /> Out of Scope
            </h3>
            <ul className="space-y-2">
              {outScope.map((item, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-gray-500">
                  <span className="w-1.5 h-1.5 bg-red-300 rounded-full mt-2 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Stakeholder Analysis */}
      <Section title="5. Stakeholder Analysis">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {['Stakeholder', 'Role', 'Interest / Expectation', 'Influence', 'Type'].map(h => (
                  <th key={h} className="text-left py-2 px-3 font-semibold text-gray-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stakeholders.map((s, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                  <td className="py-2.5 px-3 font-medium text-gray-800">{s.name}</td>
                  <td className="py-2.5 px-3 text-gray-600">{s.role}</td>
                  <td className="py-2.5 px-3 text-gray-600 max-w-xs">{s.interest}</td>
                  <td className="py-2.5 px-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.influence === 'High' ? 'bg-red-100 text-red-700' : s.influence === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                      {s.influence}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.type === 'Internal' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                      {s.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* Feasibility */}
      <Section title="6. Feasibility Study">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {feasibility.map(f => (
            <div key={f.label} className="border border-gray-200 rounded-xl p-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-gray-800 text-sm mb-3">{f.label}</h3>
              <ul className="space-y-1.5 mb-4">
                {f.points.map((p, i) => (
                  <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                    <CheckCircle className="w-3.5 h-3.5 text-green-500 mt-0.5 flex-shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${f.verdictColor}`}>
                ✓ {f.verdict}
              </span>
            </div>
          ))}
        </div>
      </Section>

      {/* LO Summary */}
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-5 h-5 text-amber-600" />
          <h3 className="font-bold text-amber-800">LO1 Evidence Summary</h3>
        </div>
        <p className="text-sm text-amber-700">
          This page demonstrates LO1 compliance by defining a clear project brief with problem context, SMART objectives, stakeholder analysis,
          scope boundaries, and a three-dimension feasibility study — all required criteria for initiating a BTEC Level 6 independent project.
        </p>
      </div>
    </div>
  );
}
