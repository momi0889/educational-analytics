/**
 * src/data/config.ts
 * Static config: architecture, DB schema, tech stack,
 * sprint timeline, modules list, learning outcomes.
 */

// ─── 6-Layer Architecture ─────────────────────────────────────
export const architecture = [
  { no: 6, layer: 'Presentation Layer',   desc: 'Next.js 14 App Router — 12 pages, layouts, React components, Tailwind CSS',                color: 'bg-indigo-50 border-indigo-300 text-indigo-800', bar: 'bg-indigo-500' },
  { no: 5, layer: 'State / Context Layer',desc: 'AuthContext · LanguageContext · NotificationContext (React Context API)',                    color: 'bg-purple-50 border-purple-300 text-purple-800', bar: 'bg-purple-500' },
  { no: 4, layer: 'API Client Layer',     desc: 'Axios instance with JWT Bearer interceptor → REST calls to /api/* on Express',              color: 'bg-blue-50 border-blue-300 text-blue-800',       bar: 'bg-blue-500'   },
  { no: 3, layer: 'Business Logic Layer', desc: 'Express controllers: analytics engine, OLS forecasting, risk scoring, scheduler service',   color: 'bg-cyan-50 border-cyan-300 text-cyan-800',       bar: 'bg-cyan-500'   },
  { no: 2, layer: 'Data Access Layer',    desc: 'Mongoose models: User · Student · Grade · Attendance · Lesson · Notification · Message',    color: 'bg-emerald-50 border-emerald-300 text-emerald-800', bar: 'bg-emerald-500' },
  { no: 1, layer: 'Database Layer',       desc: 'MongoDB — 7 collections: users, students, grades, attendances, lessons, notifications, messages', color: 'bg-amber-50 border-amber-300 text-amber-800', bar: 'bg-amber-500' },
];

export const apiRoutes = [
  { route: '/api/auth',          color: 'bg-purple-100 text-purple-700',  methods: 'POST /login · /register · GET /me' },
  { route: '/api/students',      color: 'bg-blue-100 text-blue-700',      methods: 'GET · POST · PUT /:id · DELETE /:id' },
  { route: '/api/grades',        color: 'bg-emerald-100 text-emerald-700',methods: 'GET · POST · DELETE /:id · GET /subjects' },
  { route: '/api/attendance',    color: 'bg-cyan-100 text-cyan-700',      methods: 'GET · POST · POST /bulk' },
  { route: '/api/analytics',     color: 'bg-indigo-100 text-indigo-700',  methods: 'GET /kpis · /system · /forecast · /student/:id' },
  { route: '/api/risk',          color: 'bg-rose-100 text-rose-700',      methods: 'GET · GET /all · GET /summary · PATCH /resolve' },
  { route: '/api/lessons',       color: 'bg-amber-100 text-amber-700',    methods: 'GET · POST · PUT · DELETE · POST /auto-schedule' },
  { route: '/api/notifications', color: 'bg-orange-100 text-orange-700',  methods: 'GET · PATCH /read · POST /mark-all-read · DELETE' },
  { route: '/api/messages',      color: 'bg-teal-100 text-teal-700',      methods: 'GET /inbox · POST · POST /bulk · PATCH /read' },
  { route: '/api/chat',          color: 'bg-violet-100 text-violet-700',  methods: 'POST (message + history array)' },
  { route: '/api/report',        color: 'bg-sky-100 text-sky-700',        methods: 'GET (aggregated report data)' },
];

// ─── MongoDB schema ───────────────────────────────────────────
export const schema = [
  {
    name: 'Students', color: 'indigo',
    fields: [
      '_id: ObjectId (PK)',
      'studentId: String (unique, STU00001…)',
      'firstName / lastName: String',
      'email: String (unique)',
      'group: CS-1A | IS-2B | … (100 groups)',
      'year: Number (1–4)',
      'major: String (5 departments)',
      'phone: String',
      'status: stable | improved | declined | risk',
      'assignedTeacher: String',
      'recommendations: String[]',
      'performanceHistory: [{date, score, note}]',
    ],
  },
  {
    name: 'Grades', color: 'emerald',
    fields: [
      '_id: ObjectId (PK)',
      'student: Ref<Student> (FK)',
      'subject: String (6 subjects)',
      'score: Number (0–100)',
      'examType: homework | quiz | midterm | final',
      'semester: 2024-Spring | 2024-Fall | 2025-Spring',
      'date: Date',
      'notes: String (optional)',
    ],
  },
  {
    name: 'Attendance', color: 'blue',
    fields: [
      '_id: ObjectId (PK)',
      'student: Ref<Student> (FK)',
      'date: Date',
      'subject: String',
      'status: present | absent | late | excused',
      'notes: String (optional)',
    ],
  },
  {
    name: 'Users', color: 'purple',
    fields: [
      '_id: ObjectId (PK)',
      'name: String',
      'email: String (unique)',
      'password: bcrypt hash (10 rounds)',
      'role: admin | teacher',
      'createdAt: Date',
    ],
  },
  {
    name: 'Lessons', color: 'amber',
    fields: [
      '_id: ObjectId (PK)',
      'student: Ref<Student> (FK)',
      'studentName / teacherName: String',
      'date: Date',
      'startTime / endTime: HH:MM',
      'duration: Number (minutes)',
      'subject: String',
      'topic: String',
      'status: scheduled | completed | cancelled',
      'isAutoScheduled: Boolean',
    ],
  },
  {
    name: 'Notifications', color: 'rose',
    fields: [
      '_id: ObjectId (PK)',
      'type: risk_detected | lesson_scheduled | …',
      'title / body: String',
      'isRead: Boolean (default false)',
      'priority: low | normal | high',
      'icon: String',
      'metadata: Object (flexible)',
      'createdAt: Date',
    ],
  },
  {
    name: 'Messages', color: 'teal',
    fields: [
      '_id: ObjectId (PK)',
      'fromName / fromRole: String',
      'toStudent: Ref<Student> (FK)',
      'type: lesson_alert | performance_feedback | …',
      'subject / body: String',
      'isRead: Boolean',
      'createdAt: Date',
    ],
  },
];

// ─── Tech stack ───────────────────────────────────────────────
export const techStack = [
  { layer: 'Frontend Framework', tech: 'Next.js 14',         version: '14.2',      reason: 'App Router, SSR/SSG, file-based routing, built-in optimisation',      color: 'bg-black text-white' },
  { layer: 'Styling',            tech: 'Tailwind CSS',        version: '3.4',       reason: 'Utility-first, zero runtime overhead, consistent design system',       color: 'bg-cyan-500 text-white' },
  { layer: 'Charts',             tech: 'Recharts',            version: '2.12',      reason: 'React-native SVG charts, responsive containers, custom tooltips',      color: 'bg-orange-500 text-white' },
  { layer: 'Type Safety',        tech: 'TypeScript 5',        version: '5.4',       reason: 'Compile-time interface checks, IntelliSense, safer refactoring',       color: 'bg-blue-600 text-white' },
  { layer: 'HTTP Client',        tech: 'Axios',               version: '1.7',       reason: 'Interceptors for JWT injection and automatic 401 redirect',            color: 'bg-indigo-500 text-white' },
  { layer: 'Backend',            tech: 'Node.js + Express',   version: 'v20 / 4.18',reason: 'Lightweight REST API, middleware architecture, large ecosystem',        color: 'bg-green-600 text-white' },
  { layer: 'Database',           tech: 'MongoDB + Mongoose',  version: '7 / 8.4',  reason: 'Schema-flexible NoSQL suitable for evolving student data models',      color: 'bg-green-700 text-white' },
  { layer: 'Authentication',     tech: 'JWT (jsonwebtoken)',   version: '9.0',       reason: 'Stateless, scalable token auth — no server-side session store',        color: 'bg-purple-600 text-white' },
  { layer: 'Password Hashing',   tech: 'bcryptjs',            version: '2.4',       reason: 'Industry-standard adaptive hash, 10 salt rounds',                      color: 'bg-gray-700 text-white' },
  { layer: 'Icons',              tech: 'Lucide React',        version: '0.400',     reason: '1000+ consistent SVG icons, tree-shakeable, TypeScript typed',         color: 'bg-slate-600 text-white' },
];

// ─── Sprint timeline ──────────────────────────────────────────
export const sprints = [
  { sprint: 'S1', weeks: '1–2',   title: 'Foundation',    color: 'bg-slate-600',
    tasks: ['MongoDB schema design (7 models)', 'JWT auth with Admin/Teacher roles', 'bcrypt password hashing', 'Seed script for 10,000 students', 'Express app.js + route skeleton'] },
  { sprint: 'S2', weeks: '3–4',   title: 'CRUD Modules',  color: 'bg-blue-600',
    tasks: ['Student CRUD + search/filter/paginate', 'Grade recording with exam types', 'Attendance mark/bulk-mark', 'Sidebar navigation + layout', 'Axios JWT interceptor'] },
  { sprint: 'S3', weeks: '5–6',   title: 'Analytics',     color: 'bg-indigo-600',
    tasks: ['Performance Index engine (PI formula)', 'Risk classification (3 levels)', 'Subject performance breakdown', 'Student rankings by PI', 'Recharts: line + pie + bar charts', 'Dashboard KPI cards'] },
  { sprint: 'S4', weeks: '7–8',   title: 'Forecasting',   color: 'bg-violet-600',
    tasks: ['OLS linear regression implementation', '3-period moving average', 'R² confidence score calculation', 'Grade history + prediction chart', 'At-risk detection (multi-rule)', 'Forecasting page with tabs'] },
  { sprint: 'S5', weeks: '9–10',  title: 'Intelligence',  color: 'bg-purple-600',
    tasks: ['Risk management page + intervention cards', 'Auto-scheduling (conflict avoidance)', 'Schedule calendar page', 'In-app messaging (send/bulk/read)', 'Notification centre + real-time badge'] },
  { sprint: 'S6', weeks: '11–12', title: 'Polish',        color: 'bg-emerald-600',
    tasks: ['Internationalisation: EN / Uzbek / Russian', 'AI Chat assistant (LLM backend)', 'Settings page (lang, theme, profile)', 'Data quality service', '12 functional test cases', 'Report + LO evidence pages'] },
];

export const ganttRows = [
  { label: 'Authentication & DB',  sprints: [1],    color: 'bg-slate-500' },
  { label: 'Student CRUD',         sprints: [2],    color: 'bg-blue-500' },
  { label: 'Grades & Attendance',  sprints: [2],    color: 'bg-cyan-500' },
  { label: 'Analytics Engine',     sprints: [3],    color: 'bg-indigo-500' },
  { label: 'Dashboard Charts',     sprints: [3],    color: 'bg-blue-400' },
  { label: 'OLS Forecasting',      sprints: [4],    color: 'bg-violet-500' },
  { label: 'At-Risk Detection',    sprints: [4],    color: 'bg-rose-500' },
  { label: 'Risk Management',      sprints: [5],    color: 'bg-red-500' },
  { label: 'Auto-Scheduling',      sprints: [5],    color: 'bg-amber-500' },
  { label: 'Messaging & Notif.',   sprints: [5, 6], color: 'bg-teal-500' },
  { label: 'i18n (EN/UZ/RU)',      sprints: [6],    color: 'bg-emerald-500' },
  { label: 'AI Chat',              sprints: [6],    color: 'bg-purple-500' },
  { label: 'Testing & Docs',       sprints: [6],    color: 'bg-gray-500' },
];

// ─── Modules list ─────────────────────────────────────────────
export const modules = [
  { color: 'indigo',  label: 'Dashboard',       href: '/dashboard',               desc: '6 KPI cards + 4 live Recharts visualisations. Performance trend, risk pie, subject bar, top performers list.' },
  { color: 'blue',    label: 'Students',         href: '/dashboard/students',      desc: 'Full CRUD: add/edit/delete modals, search by name, filter by group/risk, sort any column, pagination.' },
  { color: 'emerald', label: 'Grades',           href: '/dashboard/grades',        desc: 'Grade records per student/subject/semester/examType. Filter & delete. Score distribution bar on top.' },
  { color: 'cyan',    label: 'Attendance',       href: '/dashboard/attendance',    desc: 'Mark present/absent/late/excused per subject+date. Bulk import. Date range filter. Effective rate stat.' },
  { color: 'violet',  label: 'Analytics',        href: '/dashboard/analytics',     desc: 'PI engine (0.7×grade + 0.3×att), risk classifier, subject breakdown, student rankings table, trend chart.' },
  { color: 'sky',     label: 'Forecasting',      href: '/dashboard/forecasting',   desc: 'OLS linear regression + 3-period moving average. Next-grade prediction with R² confidence score.' },
  { color: 'rose',    label: 'Risk Management',  href: '/dashboard/risk',          desc: 'At-risk student cards with metrics, recommendations, one-click lesson scheduling, resolve action.' },
  { color: 'amber',   label: 'Schedule',         href: '/dashboard/schedule',      desc: 'Weekly calendar of extra lessons. Conflict-free auto-scheduling for all at-risk students by group.' },
  { color: 'teal',    label: 'Messages',         href: '/dashboard/messages',      desc: 'In-app messaging between teachers and students. Bulk message to at-risk cohort. Read receipts.' },
  { color: 'orange',  label: 'Notifications',    href: '/dashboard/notifications', desc: 'Real-time alerts for risk events, lesson changes, performance updates. Unread badge counter.' },
  { color: 'purple',  label: 'AI Chat',          href: '/dashboard/chat',          desc: 'Conversational assistant for analytics questions. Chat history maintained per session via LLM backend.' },
  { color: 'slate',   label: 'Settings',         href: '/dashboard/settings',      desc: 'Language switcher (EN/UZ/RU), dark/light theme, profile info editor. All preferences in localStorage.' },
];

// ─── Learning outcomes ────────────────────────────────────────
export const learningOutcomes = [
  {
    lo: 'LO1', href: '/dashboard/lo1', title: 'Project Initiation',
    colorBg: 'bg-amber-100', colorBadge: 'bg-amber-100 text-amber-700',
    colorBorder: 'border-amber-300', colorText: 'text-amber-700', colorCard: 'bg-amber-50',
    items: [
      'Project background, problem statement & context',
      'SMART objectives table (5 objectives, all verified)',
      'Stakeholder analysis (5 stakeholders, power/interest mapped)',
      'In-scope (10 items) and out-of-scope (6 items) definition',
      'Technical, financial & time feasibility — all 3 rated Feasible',
    ],
  },
  {
    lo: 'LO2', href: '/dashboard/lo2', title: 'Project Planning',
    colorBg: 'bg-blue-100', colorBadge: 'bg-blue-100 text-blue-700',
    colorBorder: 'border-blue-300', colorText: 'text-blue-700', colorCard: 'bg-blue-50',
    items: [
      'Agile (Scrum) methodology selected and justified',
      '6-sprint project timeline (2 weeks per sprint, 12 weeks total)',
      '12 functional requirements categorised with MoSCoW priority',
      '6 non-functional requirements (performance, security, i18n, etc.)',
      'Risk register: 5 risks with likelihood, impact & mitigation strategy',
    ],
  },
  {
    lo: 'LO3', href: '/dashboard/lo3', title: 'Implementation Evidence',
    colorBg: 'bg-green-100', colorBadge: 'bg-green-100 text-green-700',
    colorBorder: 'border-green-300', colorText: 'text-green-700', colorCard: 'bg-green-50',
    items: [
      '6-layer system architecture (Presentation → Database)',
      '10-technology stack with individual justifications',
      '12 implemented modules with live page links',
      '12 functional test cases — 12/12 passed (100% pass rate)',
      'Sprint-by-sprint development evidence (code + screenshots)',
    ],
  },
  {
    lo: 'LO4', href: '/dashboard/lo4', title: 'Evaluation & Reflection',
    colorBg: 'bg-purple-100', colorBadge: 'bg-purple-100 text-purple-700',
    colorBorder: 'border-purple-300', colorText: 'text-purple-700', colorCard: 'bg-purple-50',
    items: [
      'Objectives evaluation: 5/5 SMART objectives fully met',
      '6 UAT scenarios with tester notes — all 6 passed',
      'Documented system strengths (6 specific points)',
      '5 prioritised improvement recommendations with justifications',
      'Critical reflection: what worked, what to improve, overall conclusion',
    ],
  },
];
