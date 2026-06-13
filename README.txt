================================================================
  BTEC LEVEL 6 — UNIT 2: INDEPENDENT PROJECT
  README & TECHNICAL DOCUMENTATION
================================================================
  Project Title  : Formation of an Analytical Indicator System
                   to Support Forecasting-Based Decision-Making
                   in the Educational Process
  System Name    : EduAnalytics v3.0
  Qualification  : BTEC Level 6 National Extended Diploma
  Unit           : Unit 2 — Independent Project
  Year           : 2025
  Author         : mominaxonoloviddinova444@gmail.com
================================================================


================================================================
  TABLE OF CONTENTS
================================================================
  1.  Project Overview
  2.  Programming Languages
  3.  Frameworks & Technologies
  4.  Database
  5.  System Architecture
  6.  Project Folder Structure
  7.  Key Features
  8.  Analytics & Forecasting Algorithms
  9.  System Requirements
  10. Installation & Setup
  11. How to Run the Project
  12. API Endpoints Reference
  13. User Roles & Permissions
  14. Demo Credentials
  15. Environment Variables Reference
  16. Troubleshooting
  17. BTEC Learning Outcomes Coverage
================================================================


----------------------------------------------------------------
  1. PROJECT OVERVIEW
----------------------------------------------------------------
  EduAnalytics is a full-stack web-based educational analytics
  and decision-support system. It enables academic institutions
  to monitor student performance, predict future grades using
  statistical forecasting, and identify at-risk students before
  it is too late to intervene.

  Problem Solved:
    Traditional spreadsheet-based tracking cannot scale, lacks
    forecasting capability, and misses at-risk students until
    failure occurs. EduAnalytics automates this entire process.

  Core Capabilities:
    • Student performance tracking (grades + attendance)
    • Composite Performance Index calculation
    • Automated risk classification (3 levels)
    • OLS linear regression grade forecasting
    • Interactive analytics dashboard
    • Extra lesson scheduling for at-risk students
    • Real-time notifications and in-app messaging
    • Role-based access control (Admin / Teacher)
    • Multi-language interface (English / Uzbek / Russian)

  Development Methodology : Agile (Scrum-inspired, 6 sprints)
  Total Development Time  : 12 weeks


----------------------------------------------------------------
  2. PROGRAMMING LANGUAGES
----------------------------------------------------------------
  Language              Version    Usage
  --------------------  ---------  ----------------------------
  JavaScript (ES2022)   ES2022     Backend logic, API, seeder
  TypeScript            5.x        Frontend components & hooks
  HTML5                 —          Page markup (via JSX/TSX)
  CSS3                  —          Base styles (via Tailwind)
  JSON                  —          Config files, API responses


----------------------------------------------------------------
  3. FRAMEWORKS & TECHNOLOGIES
----------------------------------------------------------------

  FRONTEND
  --------
  Package                Version    Purpose
  ---------------------  ---------  --------------------------
  Next.js                14.x       React framework, App Router
  React                  18.x       UI component library
  TypeScript             5.x        Type-safe frontend code
  Tailwind CSS           3.x        Utility-first CSS styling
  Recharts               2.x        Charts and data visualisation
  Axios                  1.x        HTTP client, JWT interceptors
  Lucide React           latest     SVG icon library
  clsx                   2.x        Conditional CSS class utility

  BACKEND
  -------
  Package                Version    Purpose
  ---------------------  ---------  --------------------------
  Node.js                18+        JavaScript server runtime
  Express.js             4.x        REST API web framework
  Mongoose               7.x        MongoDB ODM
  jsonwebtoken           9.x        JWT creation and validation
  bcryptjs               2.x        Password hashing (salt=10)
  cors                   2.x        Cross-Origin Resource Sharing
  dotenv                 16.x       Environment variable loader
  morgan                 1.x        HTTP request logger
  nodemon                3.x        Auto-restart dev server

  ANALYTICS ENGINE (custom, no external ML library)
  -------------------------------------------------
  Algorithm                  Description
  -------------------------  --------------------------------
  OLS Linear Regression      Grade trend & next-grade forecast
  3-Period Moving Average    Smoothed performance trend
  Performance Index (PI)     PI = 0.7 × Grade + 0.3 × Attend
  Multi-Rule Risk Scoring    Classifies students into 3 levels
  R² Confidence Score        Forecasting model accuracy metric


----------------------------------------------------------------
  4. DATABASE
----------------------------------------------------------------
  Type          : NoSQL — Document-Oriented Database
  System        : MongoDB Community Server v6+
  ODM           : Mongoose v7 (schema validation + middleware)

  Connection Strings:
    Local  — mongodb://localhost:27017/edu_analytics
    Cloud  — mongodb+srv://<user>:<pass>@cluster.mongodb.net/
             (set via MONGODB_URI in .env)

  Collections & Schemas:
  ┌──────────────┬─────────────────────────────────────────────┐
  │ Collection   │ Key Fields                                  │
  ├──────────────┼─────────────────────────────────────────────┤
  │ users        │ name, email, password (hashed), role        │
  │ students     │ studentId, firstName, lastName, group,      │
  │              │ year, major, phone, email, createdAt        │
  │ grades       │ studentId, subject, score, date, semester   │
  │ attendances  │ studentId, subject, present, total, date    │
  └──────────────┴─────────────────────────────────────────────┘

  Seed Data (npm run seed creates):
    - 30 sample students across 3 groups (CS-101, CS-102, CS-103)
    - Grade records for 6 subjects per student
    - Attendance records for 6 subjects per student
    - 1 Admin account + 1 Teacher account


----------------------------------------------------------------
  5. SYSTEM ARCHITECTURE
----------------------------------------------------------------
  The system uses a 6-layer client-server architecture:

  ┌─────────────────────────────────────────────┐
  │  Layer 6 — Presentation Layer               │
  │  Next.js 14 pages, React components,        │
  │  Tailwind CSS, Recharts visualisations      │
  ├─────────────────────────────────────────────┤
  │  Layer 5 — State / Context Layer            │
  │  AuthContext, LanguageContext,              │
  │  NotificationContext (React Context API)    │
  ├─────────────────────────────────────────────┤
  │  Layer 4 — API Client Layer                 │
  │  Axios instance with JWT Bearer interceptor │
  │  → HTTP requests to Express REST API        │
  ├─────────────────────────────────────────────┤
  │  Layer 3 — Business Logic Layer             │
  │  Express controllers: analytics engine,     │
  │  forecasting engine, risk scoring module    │
  ├─────────────────────────────────────────────┤
  │  Layer 2 — Data Access Layer                │
  │  Mongoose models: User, Student,            │
  │  Grade, Attendance                          │
  ├─────────────────────────────────────────────┤
  │  Layer 1 — Database Layer                   │
  │  MongoDB — collections: users, students,    │
  │  grades, attendances                        │
  └─────────────────────────────────────────────┘

  Communication:
    Frontend (port 3000) ←→ Backend API (port 5000)
    All requests authenticated via JWT Bearer token
    CORS configured to allow only CLIENT_URL origin


----------------------------------------------------------------
  6. PROJECT FOLDER STRUCTURE
----------------------------------------------------------------

  Source_Code/
  │
  ├── backend/
  │   ├── src/
  │   │   ├── config/
  │   │   │   └── database.js          — MongoDB connection setup
  │   │   ├── controllers/
  │   │   │   ├── authController.js    — Login, register, JWT issue
  │   │   │   ├── studentController.js — Student CRUD operations
  │   │   │   ├── gradeController.js   — Grade CRUD operations
  │   │   │   ├── attendanceController.js — Attendance CRUD
  │   │   │   └── analyticsController.js  — Analytics + forecasting
  │   │   ├── middleware/
  │   │   │   ├── auth.js              — JWT verification middleware
  │   │   │   └── errorHandler.js      — Global error handler
  │   │   ├── models/
  │   │   │   ├── User.js              — User schema (admin/teacher)
  │   │   │   ├── Student.js           — Student schema
  │   │   │   ├── Grade.js             — Grade schema
  │   │   │   └── Attendance.js        — Attendance schema
  │   │   ├── routes/
  │   │   │   ├── auth.js              — POST /api/auth/*
  │   │   │   ├── students.js          — CRUD /api/students/*
  │   │   │   ├── grades.js            — CRUD /api/grades/*
  │   │   │   ├── attendance.js        — CRUD /api/attendance/*
  │   │   │   └── analytics.js         — GET  /api/analytics/*
  │   │   └── seed.js                  — Database population script
  │   ├── server.js                    — Express app entry point
  │   ├── .env                         — Environment variables
  │   ├── .env.example                 — Environment variables template
  │   └── package.json
  │
  └── frontend/
      ├── src/
      │   ├── app/
      │   │   ├── page.tsx             — Login page (auto-login)
      │   │   └── dashboard/
      │   │       ├── layout.tsx       — Dashboard shell + sidebar
      │   │       ├── page.tsx         — Main dashboard (KPIs + charts)
      │   │       ├── students/        — Student management page
      │   │       ├── grades/          — Grades management page
      │   │       ├── attendance/      — Attendance management page
      │   │       ├── analytics/       — Analytics & indicators page
      │   │       ├── forecasting/     — Forecasting & predictions
      │   │       ├── risk/            — At-risk students management
      │   │       ├── schedule/        — Extra lesson scheduling
      │   │       ├── messages/        — Student messaging system
      │   │       ├── notifications/   — System notifications
      │   │       └── settings/        — User preferences & i18n
      │   ├── components/
      │   │   ├── layout/
      │   │   │   ├── Sidebar.tsx      — Navigation sidebar
      │   │   │   └── Header.tsx       — Top header bar
      │   │   ├── ui/
      │   │   │   ├── KPICard.tsx      — KPI metric card
      │   │   │   ├── Modal.tsx        — Reusable modal dialog
      │   │   │   ├── RiskBadge.tsx    — Risk level colour badge
      │   │   │   └── LoadingSpinner.tsx
      │   │   ├── charts/
      │   │   │   ├── PerformanceLineChart.tsx
      │   │   │   ├── RiskDistributionPie.tsx
      │   │   │   ├── AttendanceBarChart.tsx
      │   │   │   └── GradeDistributionBar.tsx
      │   │   └── tables/
      │   │       └── StudentTable.tsx — Sortable, filterable table
      │   ├── context/
      │   │   ├── AuthContext.tsx      — JWT auth state
      │   │   ├── LanguageContext.tsx  — i18n language state
      │   │   └── NotificationContext.tsx
      │   ├── hooks/
      │   │   └── useAuth.ts           — Auth helper hook
      │   └── lib/
      │       ├── api.ts               — Axios instance + all API calls
      │       ├── auth.ts              — Token storage utilities
      │       └── translations.ts      — EN / UZ / RU strings
      ├── .env.local                   — Frontend env variables
      ├── .env.local.example           — Frontend env template
      ├── next.config.js
      ├── tailwind.config.js
      └── package.json


----------------------------------------------------------------
  7. KEY FEATURES
----------------------------------------------------------------
  Module               Features
  -------------------  ----------------------------------------
  Authentication       JWT login, bcrypt password hashing,
                       role-based route protection, auto-login

  Student Management   Add / Edit / Delete / View students,
                       search by name/ID/email, filter by group,
                       sort by any column, pagination

  Grade Management     Record grades per subject per student,
                       bulk view, subject-wise breakdown

  Attendance Tracking  Record attendance %, subject-wise,
                       integrated into Performance Index

  Analytics Engine     Performance Index (PI = 0.7G + 0.3A),
                       risk classification, rankings, KPI cards,
                       subject averages, top performers list

  Forecasting          OLS regression on grade history,
                       3-period moving average, R² confidence,
                       next-grade prediction, trend charts

  Risk Management      At-risk list, colour-coded status badges,
                       intervention recommendations, status
                       tracking (Stable/Improved/Declined)

  Scheduling           Extra lesson calendar, conflict detection,
                       auto-schedule all risk students,
                       mark completed / cancel lesson

  Messaging            In-app messages to students, bulk message
                       all risk students, message history

  Notifications        Real-time alert centre, unread count badge,
                       mark read/unread, clear all

  Internationalisation English / Uzbek / Russian full translation,
                       localStorage language persistence

  Settings             Theme, notification toggles, risk threshold
                       sliders, password change, language selector


----------------------------------------------------------------
  8. ANALYTICS & FORECASTING ALGORITHMS
----------------------------------------------------------------

  8.1 Performance Index (PI)
  --------------------------
  Formula : PI = (0.7 × average_grade) + (0.3 × attendance_rate)
  Range   : 0 – 100
  Purpose : Single composite score per student

  8.2 Risk Classification
  -----------------------
  Score Range    Risk Level          Action Required
  -------------  ------------------  -------------------------
  PI ≥ 70        Low Risk            Monitor normally
  50 ≤ PI < 70   Needs Attention     Schedule extra support
  PI < 50        High Risk           Immediate intervention

  Additional rules:
    - Attendance < 60% → auto-escalate to High Risk
    - Declining trend for 3+ consecutive periods → Needs Attention
    - Predicted next grade < 50 → High Risk flag

  8.3 OLS Linear Regression (Forecasting)
  ----------------------------------------
  Input   : Historical grade sequence [g1, g2, g3, ... gn]
  Output  : Predicted next grade + R² confidence score
  Formula :
    x̄ = mean of [1, 2, 3, ..., n]
    ȳ = mean of grades
    slope (b1) = Σ[(xi - x̄)(yi - ȳ)] / Σ[(xi - x̄)²]
    intercept (b0) = ȳ - b1 × x̄
    prediction = b0 + b1 × (n + 1)
  Minimum data points required: 3 grades
  Falls back to "Insufficient Data" message if n < 3

  8.4 3-Period Moving Average
  ---------------------------
  Formula : MA₃ = (g_n + g_(n-1) + g_(n-2)) / 3
  Purpose : Smooth short-term grade fluctuations


----------------------------------------------------------------
  9. SYSTEM REQUIREMENTS
----------------------------------------------------------------
  Component   Minimum Version   Notes
  ----------  ----------------  --------------------------------
  Node.js     v18.0.0           Check: node --version
  npm         v9.0.0            Check: npm --version
  MongoDB     v6.0.0            Community Server (free)
  Browser     Chrome 110+       Also: Firefox 110+, Edge 110+
  RAM         4 GB              8 GB recommended
  Storage     500 MB            Includes node_modules
  OS          Windows 10/11     Also: macOS 12+, Ubuntu 20.04+
  Screen      1024 × 768 px     1920 × 1080 recommended


----------------------------------------------------------------
  10. INSTALLATION & SETUP
----------------------------------------------------------------

  --- INSTALL NODE.JS ---
  Download from: https://nodejs.org/en/download
  Choose LTS version (18.x or 20.x)
  Verify install:
    node --version   (should show v18.x.x or higher)
    npm --version    (should show v9.x.x or higher)

  --- INSTALL MONGODB ---
  Download from: https://www.mongodb.com/try/download/community
  Install MongoDB Community Server v6+
  During install, choose "Install MongoDB as a Service"
  Verify install:
    mongod --version   (should show v6.x.x or higher)

  --- START MONGODB SERVICE ---
  Windows (Command Prompt as Administrator):
    net start MongoDB

  macOS:
    brew services start mongodb-community

  Linux (Ubuntu):
    sudo systemctl start mongod

  Verify MongoDB is running:
    mongosh   (should open MongoDB shell without errors)


----------------------------------------------------------------
  11. HOW TO RUN THE PROJECT
----------------------------------------------------------------

  ════════════════════════════════════════
   TERMINAL 1 — BACKEND SETUP & START
  ════════════════════════════════════════

  Step 1 — Navigate to backend folder
  ------------------------------------
    cd Source_Code/backend

  Step 2 — Install dependencies
  ------------------------------------
    npm install

  Step 3 — Create environment file
  ------------------------------------
  Windows:
    copy .env.example .env
  Mac / Linux:
    cp .env.example .env

  Step 4 — Verify .env file contents
  ------------------------------------
  Open .env in any text editor and confirm:

    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/edu_analytics
    JWT_SECRET=diploma_project_secret_key_2025_edu_analytics
    CLIENT_URL=http://localhost:3000
    NODE_ENV=development

  Step 5 — Seed the database
  ------------------------------------
    npm run seed

  Expected output:
    ✓ Connected to MongoDB
    ✓ Old data cleared
    ✓ 2 users created (admin + teacher)
    ✓ 30 students created
    ✓ Grade records created
    ✓ Attendance records created
    ✓ Database seeded successfully!

  Step 6 — Start backend server
  ------------------------------------
    npm run dev

  Expected output:
    [nodemon] starting `node server.js`
    Server running on port 5000
    MongoDB connected successfully

  Backend is now running at: http://localhost:5000
  Keep this terminal open.

  ════════════════════════════════════════
   TERMINAL 2 — FRONTEND SETUP & START
  ════════════════════════════════════════

  Step 7 — Open a NEW terminal window
  ------------------------------------
  Important: Do NOT close Terminal 1.

  Step 8 — Navigate to frontend folder
  ------------------------------------
    cd Source_Code/frontend

  Step 9 — Install dependencies
  ------------------------------------
    npm install
  (This may take 1–3 minutes — downloading ~300 packages)

  Step 10 — Create environment file
  ------------------------------------
  Windows:
    copy .env.local.example .env.local
  Mac / Linux:
    cp .env.local.example .env.local

  Verify .env.local contains:
    NEXT_PUBLIC_API_URL=http://localhost:5000/api

  Step 11 — Start frontend server
  ------------------------------------
    npm run dev

  Expected output:
    ▲ Next.js 14.x.x
    - Local:   http://localhost:3000
    ✓ Ready in 2.3s

  Frontend is now running at: http://localhost:3000

  ════════════════════════════════════════
   OPEN IN BROWSER
  ════════════════════════════════════════

  Step 12 — Open browser
  ------------------------------------
  Navigate to: http://localhost:3000

  The system automatically logs in as admin.
  You will be redirected to the Dashboard page.

  To log in manually with a different account,
  clear localStorage in browser DevTools (F12)
  and refresh the page.


----------------------------------------------------------------
  12. API ENDPOINTS REFERENCE
----------------------------------------------------------------

  Base URL: http://localhost:5000/api
  Auth    : All routes (except /auth/login) require header:
            Authorization: Bearer <JWT_TOKEN>

  AUTHENTICATION
  --------------
  POST   /auth/login              Login, returns JWT token
  POST   /auth/register           Create new user account

  STUDENTS
  --------
  GET    /students                Get all students (with analytics)
  GET    /students/:id            Get single student details
  POST   /students                Create new student
  PUT    /students/:id            Update student data
  DELETE /students/:id            Delete student record

  GRADES
  ------
  GET    /grades                  Get all grade records
  GET    /grades/:studentId       Get grades for one student
  POST   /grades                  Add new grade record
  PUT    /grades/:id              Update grade record
  DELETE /grades/:id              Delete grade record

  ATTENDANCE
  ----------
  GET    /attendance              Get all attendance records
  GET    /attendance/:studentId   Get attendance for one student
  POST   /attendance              Add attendance record
  PUT    /attendance/:id          Update attendance record
  DELETE /attendance/:id          Delete attendance record

  ANALYTICS
  ---------
  GET    /analytics/overview      Dashboard KPIs and summary stats
  GET    /analytics/students      Per-student analytics (full list)
  GET    /analytics/student/:id   Single student full analytics
  GET    /analytics/forecast      All students forecasting data
  GET    /analytics/subjects      Subject-wise performance breakdown


----------------------------------------------------------------
  13. USER ROLES & PERMISSIONS
----------------------------------------------------------------

  Feature                        Admin    Teacher
  -----------------------------  -------  -------
  View Dashboard                 ✓        ✓
  View Student List              ✓        ✓
  Add / Edit / Delete Students   ✓        ✗
  View Grades & Attendance       ✓        ✓
  Add / Edit Grades              ✓        ✗
  Add / Edit Attendance          ✓        ✗
  View Analytics                 ✓        ✓
  View Forecasting               ✓        ✓
  View Risk Students             ✓        ✓
  Schedule Extra Lessons         ✓        ✓
  Send Messages                  ✓        ✓
  View Notifications             ✓        ✓
  Access Settings                ✓        ✓
  Register New Users             ✓        ✗


----------------------------------------------------------------
  14. DEMO CREDENTIALS
----------------------------------------------------------------

  Role     Email                 Password     Access Level
  -------  --------------------  -----------  ----------------
  Admin    admin@edu.uz          admin123     Full access
  Teacher  teacher@edu.uz        teacher123   Read + schedule

  Note: Passwords are hashed with bcrypt (salt rounds = 10).
  The plaintext passwords above are only for demo purposes.
  Change them before any real deployment.


----------------------------------------------------------------
  15. ENVIRONMENT VARIABLES REFERENCE
----------------------------------------------------------------

  BACKEND (.env)
  --------------
  Variable        Example Value                         Required
  --------------  ------------------------------------  --------
  PORT            5000                                  Yes
  MONGODB_URI     mongodb://localhost:27017/edu_analytics Yes
  JWT_SECRET      diploma_project_secret_key_2025       Yes
  JWT_EXPIRES_IN  7d                                    Optional
  CLIENT_URL      http://localhost:3000                 Yes
  NODE_ENV        development                           Yes

  FRONTEND (.env.local)
  ----------------------
  Variable                  Example Value                Required
  ------------------------  ---------------------------  --------
  NEXT_PUBLIC_API_URL       http://localhost:5000/api    Yes


----------------------------------------------------------------
  16. TROUBLESHOOTING
----------------------------------------------------------------

  PROBLEM : "MongoServerError: connect ECONNREFUSED 127.0.0.1:27017"
  CAUSE   : MongoDB service is not running
  FIX     :
    Windows : Run CMD as Administrator → net start MongoDB
    macOS   : brew services start mongodb-community
    Linux   : sudo systemctl start mongod

  ---------------------------------------------------------------

  PROBLEM : "Error: listen EADDRINUSE :::5000"
  CAUSE   : Port 5000 is already in use
  FIX     :
    Find process: netstat -ano | findstr :5000   (Windows)
    Kill it     : taskkill /PID <PID> /F         (Windows)
    OR change PORT in .env to 5001
    AND update NEXT_PUBLIC_API_URL in .env.local

  ---------------------------------------------------------------

  PROBLEM : "Error: listen EADDRINUSE :::3000"
  CAUSE   : Port 3000 is already in use
  FIX     : npm run dev -- -p 3001
    Then update CLIENT_URL in backend .env

  ---------------------------------------------------------------

  PROBLEM : CORS error in browser (Access-Control-Allow-Origin)
  CAUSE   : CLIENT_URL in .env does not match frontend URL
  FIX     : Open backend/.env
    Set exactly: CLIENT_URL=http://localhost:3000
    Restart backend server

  ---------------------------------------------------------------

  PROBLEM : "Cannot find module '...'" after npm install
  CAUSE   : Corrupted or incomplete node_modules
  FIX     :
    Windows:
      rmdir /s /q node_modules
      del package-lock.json
      npm install
    Mac / Linux:
      rm -rf node_modules package-lock.json
      npm install

  ---------------------------------------------------------------

  PROBLEM : Seed script fails with "E11000 duplicate key error"
  CAUSE   : Database already seeded — duplicate emails exist
  FIX     : The seed script clears old data automatically.
    If error persists, manually drop the database:
      mongosh
      use edu_analytics
      db.dropDatabase()
    Then run: npm run seed

  ---------------------------------------------------------------

  PROBLEM : "JWT malformed" or "JsonWebTokenError"
  CAUSE   : Token expired or localStorage is corrupted
  FIX     : Open browser DevTools (F12) → Application tab
    → Local Storage → localhost:3000
    Delete all entries, refresh page, log in again

  ---------------------------------------------------------------

  PROBLEM : Charts not rendering / blank dashboard
  CAUSE   : Backend not running or API returning errors
  FIX     : Ensure backend is running (Terminal 1 shows no errors)
    Check browser console (F12) for API error messages
    Verify NEXT_PUBLIC_API_URL in .env.local is correct

  ---------------------------------------------------------------

  PROBLEM : npm install takes very long or fails
  CAUSE   : Slow internet or npm registry timeout
  FIX     : Use a faster npm mirror:
    npm install --registry https://registry.npmjs.org
    OR try: npm install --legacy-peer-deps


----------------------------------------------------------------
  17. BTEC LEARNING OUTCOMES COVERAGE
----------------------------------------------------------------

  LO1 — Project Initiation
  -------------------------
  Evidence: Project background, problem statement, 5 SMART
  objectives, stakeholder analysis (5 stakeholders), in/out
  scope definition, technical/financial/time feasibility study.

  LO2 — Project Planning
  -----------------------
  Evidence: Agile methodology with justification, 6-sprint
  timeline, 12 functional requirements (MoSCoW priority),
  6 non-functional requirements, risk register (5 risks with
  mitigation strategies).

  LO3 — Implementation
  ---------------------
  Evidence: 6-layer system architecture, technology stack
  justification, 8 implemented modules with working features,
  12 functional test cases (100% pass rate), development
  progress documented per sprint.

  LO4 — Evaluation
  -----------------
  Evidence: 5/5 objectives met evaluation, 6 UAT scenarios
  (all passed), 6 documented strengths, 5 prioritised
  improvement recommendations, critical self-reflection,
  overall project conclusion.

  Overall Result : All 4 Learning Outcomes fully evidenced.


================================================================
  END OF README
  EduAnalytics v3.0 — BTEC Level 6 Unit 2 — 2025
================================================================
