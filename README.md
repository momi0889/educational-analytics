# EduAnalytics — Formation of an Analytical Indicator System to Support Forecasting-Based Decision-Making in the Educational Process

> **Diploma Project** | Full-Stack Educational Analytics Dashboard  
> Built with: Next.js · Node.js/Express · MongoDB · Recharts · JWT Auth

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                             │
│   ┌──────────────────────────────────────────────────────────────┐  │
│   │  Next.js 14 (App Router)  ·  Tailwind CSS  ·  Recharts       │  │
│   │                                                              │  │
│   │  Login  ──►  Dashboard                                       │  │
│   │               ├── Students (CRUD + analytics overlay)        │  │
│   │               ├── Grades   (record / filter / delete)        │  │
│   │               ├── Attendance (mark / bulk / filter)          │  │
│   │               ├── Analytics (KPIs, charts, rankings)         │  │
│   │               └── Forecasting (trend, at-risk, prediction)   │  │
│   └──────────────────────────────────────────────────────────────┘  │
│                        JWT Bearer Token                             │
└────────────────────────────┬────────────────────────────────────────┘
                             │ HTTP / REST
┌────────────────────────────▼────────────────────────────────────────┐
│                      BACKEND (Node.js / Express)                    │
│                                                                     │
│  Routes → Controllers → Services → Mongoose Models                 │
│                                                                     │
│  ┌──────────────────┐   ┌────────────────────────────────────────┐  │
│  │  Auth Module     │   │  Analytics Engine                      │  │
│  │  · login/register│   │  · Avg grade calculation               │  │
│  │  · JWT issue     │   │  · Attendance rate (weighted)          │  │
│  │  · role middleware│  │  · Performance index (0.7g + 0.3a)     │  │
│  └──────────────────┘   │  · Risk scoring (low/medium/high)      │  │
│  ┌──────────────────┐   │  · Ranking system                      │  │
│  │  Student Module  │   └────────────────────────────────────────┘  │
│  │  · CRUD          │   ┌────────────────────────────────────────┐  │
│  │  · Group filter  │   │  Forecasting Engine                    │  │
│  └──────────────────┘   │  · Linear regression (OLS)             │  │
│  ┌──────────────────┐   │  · Moving average (3-period)           │  │
│  │  Grades Module   │   │  · At-risk detection (multi-rule)      │  │
│  │  · CRUD          │   │  · Next-grade prediction               │  │
│  └──────────────────┘   │  · R² confidence score                 │  │
│  ┌──────────────────┐   └────────────────────────────────────────┘  │
│  │  Attendance      │                                               │
│  │  · mark / bulk   │                                               │
│  └──────────────────┘                                               │
└────────────────────────────┬────────────────────────────────────────┘
                             │ Mongoose ODM
┌────────────────────────────▼────────────────────────────────────────┐
│                         MongoDB Database                            │
│                                                                     │
│   Users  ·  Students  ·  Grades  ·  Attendance                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Analytical Indicators

| Indicator | Formula | Description |
|---|---|---|
| **Average Grade** | `Σ(scores) / n` | Mean of all exam scores |
| **Attendance Rate** | `(present + 0.5×late + excused) / total × 100` | Weighted attendance percentage |
| **Performance Index** | `avgGrade × 0.7 + attendanceRate × 0.3` | Combined weighted indicator |
| **Risk Level** | PI ≥ 75 → Low; 55–74 → Medium; <55 → High | Categorical risk classification |
| **Rank** | Sorted by Performance Index descending | Student position in cohort |

## Forecasting Model

- **Algorithm**: Ordinary Least Squares Linear Regression on ordered grade history
- **Prediction**: `score = slope × n + intercept` where n = number of recorded grades
- **Trend**: slope > 1.5 → Improving; < -1.5 → Declining; otherwise Stable
- **Moving Average**: 3-period MA for smoothed trend visualization
- **R² Score**: Coefficient of determination (confidence in prediction)
- **At-Risk Detection** (any rule triggers):
  - Grade trend is declining
  - Recent 5-grade average < 55
  - Latest monthly attendance rate < 60%
  - Attendance declining AND recent average < 65%

---

## Setup Instructions

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Install backend dependencies
cd educational-analytics/backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET

# Frontend
cd ../frontend
cp .env.local.example .env.local
# NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 3 user accounts (admin + 2 teachers)
- 30 students across 3 groups (CS-101, CS-102, CS-103)
- ~2,160 grade records (6 subjects × 3 semesters × 4 exam types × 30 students)
- ~15,000+ attendance records (3 months of daily data)

### 4. Start Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 3000)
cd frontend
npm run dev
```

Open http://localhost:3000

### Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@edu.uz | admin123 |
| Teacher | teacher@edu.uz | teacher123 |

---

## API Documentation

Base URL: `http://localhost:5000/api`

All endpoints except `/auth/login` require:  
`Authorization: Bearer <token>`

### Auth

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Login → returns JWT token |
| GET | `/auth/me` | Get current user |
| POST | `/auth/register` | Register user (admin only) |

### Students

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| GET | `/students` | `group`, `year`, `search`, `page`, `limit` | List students |
| GET | `/students/:id` | — | Get one student |
| GET | `/students/groups` | — | List all group names |
| POST | `/students` | — | Create student |
| PUT | `/students/:id` | — | Update student |
| DELETE | `/students/:id` | — | Deactivate (admin only) |

**Student Body:**
```json
{
  "studentId": "STU001",
  "firstName": "Amir",
  "lastName": "Karimov",
  "email": "amir@student.edu.uz",
  "group": "CS-101",
  "year": 2,
  "major": "Computer Science",
  "phone": "+998901234567"
}
```

### Grades

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| GET | `/grades` | `studentId`, `subject`, `semester`, `examType` | List grades |
| GET | `/grades/subjects` | — | List distinct subjects |
| POST | `/grades` | — | Add grade |
| PUT | `/grades/:id` | — | Update grade |
| DELETE | `/grades/:id` | — | Delete grade |

**Grade Body:**
```json
{
  "student": "<ObjectId>",
  "subject": "Mathematics",
  "score": 85,
  "examType": "midterm",
  "semester": "2025-Spring",
  "date": "2025-03-15"
}
```

### Attendance

| Method | Endpoint | Query Params | Description |
|---|---|---|---|
| GET | `/attendance` | `studentId`, `subject`, `startDate`, `endDate`, `status` | List records |
| POST | `/attendance` | — | Mark single attendance (upserts) |
| POST | `/attendance/bulk` | — | Bulk mark attendance |

**Attendance Body:**
```json
{
  "student": "<ObjectId>",
  "date": "2025-03-15",
  "subject": "Programming",
  "status": "present"
}
```

Status values: `present` | `absent` | `late` | `excused`

### Analytics

| Method | Endpoint | Description |
|---|---|---|
| GET | `/analytics/kpis` | Dashboard KPI summary |
| GET | `/analytics/system` | Full system analytics with rankings |
| GET | `/analytics/student/:studentId` | Single student analytics |
| GET | `/analytics/forecast` | System-wide forecasting results |
| GET | `/analytics/forecast/:studentId` | Single student forecast |

**KPIs Response:**
```json
{
  "success": true,
  "data": {
    "totalStudents": 30,
    "avgPerformance": 68.4,
    "avgAttendance": 74.2,
    "riskDistribution": { "low": 14, "medium": 11, "high": 5 },
    "atRiskCount": 8,
    "improvingCount": 9,
    "decliningCount": 7
  }
}
```

**Forecast Response:**
```json
{
  "success": true,
  "data": {
    "forecasts": [{
      "studentId": "...",
      "gradeTrend": "declining",
      "gradeSlope": -2.3,
      "nextGradePrediction": 51.4,
      "isAtRisk": true,
      "confidenceScore": 78
    }],
    "summary": {
      "total": 30,
      "atRiskCount": 8,
      "improvingCount": 9,
      "decliningCount": 7,
      "stableCount": 14
    }
  }
}
```

---

## Project Structure

```
educational-analytics/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express server entry
│   │   ├── config/database.js        # MongoDB connection
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT protect + adminOnly
│   │   │   └── errorHandler.js       # Centralized error handler
│   │   ├── models/
│   │   │   ├── User.js               # Admin/Teacher accounts
│   │   │   ├── Student.js            # Student profiles
│   │   │   ├── Grade.js              # Assessment scores
│   │   │   └── Attendance.js         # Attendance records
│   │   ├── controllers/              # Request handlers
│   │   ├── routes/                   # Express routers
│   │   ├── services/
│   │   │   ├── analyticsService.js   # Analytics engine
│   │   │   └── forecastingService.js # Forecasting engine (OLS)
│   │   └── scripts/seed.js           # Database seeder
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── app/                      # Next.js App Router pages
    │   │   ├── page.tsx              # Login
    │   │   └── dashboard/
    │   │       ├── page.tsx          # Overview + KPIs
    │   │       ├── students/         # Student management
    │   │       ├── grades/           # Grade management
    │   │       ├── attendance/       # Attendance tracking
    │   │       ├── analytics/        # Full analytics view
    │   │       └── forecasting/      # Predictions + at-risk
    │   ├── components/
    │   │   ├── layout/Sidebar.tsx    # Navigation sidebar
    │   │   ├── layout/Header.tsx     # Top header + user menu
    │   │   ├── ui/                   # KPICard, RiskBadge, Modal
    │   │   ├── charts/               # Recharts wrappers
    │   │   └── tables/StudentTable.tsx
    │   ├── lib/api.ts                # Axios API client
    │   ├── lib/auth.ts               # Token helpers
    │   ├── hooks/useAuth.ts          # Auth hook
    │   └── types/index.ts            # TypeScript types
    ├── tailwind.config.js
    └── package.json
```

---

## Technologies Used

| Layer | Technology | Purpose |
|---|---|---|
| Frontend Framework | Next.js 14 (App Router) | SSR / CSR hybrid React framework |
| UI Styling | Tailwind CSS | Utility-first CSS framework |
| Charts | Recharts | Composable React charting library |
| HTTP Client | Axios | API communication with interceptors |
| Icons | Lucide React | Consistent icon system |
| Backend Framework | Express.js | REST API server |
| Database | MongoDB + Mongoose | Document database + ODM |
| Authentication | JWT (jsonwebtoken) | Stateless token authentication |
| Password Security | bcryptjs | Secure password hashing |
| Statistics | Custom OLS implementation | Forecasting without external ML deps |

---

*Diploma Project — 2025*
