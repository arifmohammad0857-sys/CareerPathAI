# CareerPath AI

**Discover Your Potential. Build Your Future.**

CareerPath AI is a full-stack AI-powered career guidance and EdTech platform designed to help school students, diploma learners, undergraduates, postgraduates, and fresh graduates discover suitable career pathways based on their skills, interests, psychometric Career DNA traits, academic background, and professional goals.

---

## Core Features

### 1. Public Startup Website & Product Showcase
- Clean EdTech SaaS landing experience communicating the problem, solution, product workflow, target student & institutional segments, college partnership inquiry, and direct entry into Demo Mode or Google Sign-In.

### 2. Student Profile, Onboarding & Authentication
- **Google Authentication & Cloud Persistence** via Firebase Auth and Firestore (`users/{uid}/...`).
- **Demo Mode** preloaded with a realistic B.Tech CSE student workspace so visitors can explore every feature without signing in.
- Multi-step onboarding capturing education level, degree/specialization, technical & soft skills, interests, hobbies, career goals, and preferred work environment.

### 3. Interactive Career Assessment & 9-Dimension Career DNA
- 18-question psychometric career assessment computing 9 normalized dimensions:
  - Technical Depth, Analytical Reasoning, Creative Synthesis, Communication, Leadership & Ownership, Problem Solving, Cross-Team Collaboration, Business & Strategy, and Independent Execution.
- Interactive **Career DNA** archetype summary and Recharts radar/trait visualizations.

### 4. Universal Academic Performance Analyzer
- Supports **School (Class 9–12)**, **Diploma / Polytechnic**, **Undergraduate**, **Postgraduate**, and **Fresh Graduate** students across all streams.
- Supports five grading schemes: **Marks (Obtained / Max)**, **Percentage (%)**, **10-Point CGPA/SGPA**, **4-Point GPA**, and **Letter Grades**.
- Manual subject entry and editing with strict validation (`obtainedMarks <= maxMarks`, non-negative scores, positive maximums).
- Optional **CSV / Excel (`.csv`, `.xlsx`, `.xls`)** marksheet upload with sample CSV templates and row-level validation.
- Multi-semester / multi-year tracking, subject-wise Recharts bar charts, multi-term progression charts, strongest vs. improvement subject detection, and **Academic Performance Report PDF** export.
- Connects academic domain insights to Career DNA and Career Recommendations with a **modest 8% supporting weight**—keeping academic analysis separate from psychometric assessment so high marks alone are never treated as automatic career suitability.

### 5. Explainable Career Matching Engine (Scikit-learn & FastAPI Ready)
- Evaluates 10 career tracks across AI, Data Science, Software Engineering, Cybersecurity, Cloud Computing, Business Analytics, Finance, Entrepreneurship, Design, and Healthcare Technology.
- Combines transparent weighted scoring:
  - **Without academic records:** Skill Match (`35%`), Psychometric Trait Cosine Similarity (`35%`), TF-IDF Interest Overlap (`20%`), Education & Environment Fit (`10%`).
  - **With academic records:** Skill Match (`32%`), Trait Cosine Similarity (`33%`), TF-IDF Interest Overlap (`18%`), Education & Environment Fit (`9%`), Academic Domain Alignment (`8%`).
- Modular TypeScript scoring engine (`src/ml/careerEngine.ts`) structured for future Python FastAPI + Scikit-learn pipeline integration.

### 6. Skill Gap Analysis, Learning Roadmaps & Course Tracking
- Compares current user skills against target career requirements (`Core`, `Important`, `Bonus`) to compute readiness percentages and actionable next steps.
- Step-by-step career roadmaps with persistent milestone completion tracking.
- Curated course library with status tracking (`saved`, `in_progress`, `completed`) and progress updates.

### 7. Contextual AI Career Mentor (Server-Side Gemini API)
- Server-side `/api/counselor/chat` endpoint powered by `@google/genai` (`GEMINI_API_KEY` stays strictly on the server).
- Grounded in the student's profile, Career DNA scores, top career matches, skill gaps, and academic performance summary, with graceful fallback errors if the API key is missing or rate-limited.

### 8. Downloadable PDF Reports
- **Career Guidance Report PDF**: Full career readiness summary, Career DNA traits, top matched careers, skill gaps, roadmap milestones, and recommended courses via `jspdf`.
- **Academic Performance Report PDF**: Cumulative academic metrics, term-by-term breakdown, subject strengths, improvement targets, and career alignment context.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Recharts, Motion
- **Backend:** Express.js (`server.ts`) with Vite middleware in development
- **AI Integration:** `@google/genai` (server-side proxy routes)
- **Database & Auth:** Firebase Authentication (Google Sign-In) & Cloud Firestore with hardened `firestore.rules`
- **File Parsing & Reporting:** `xlsx` (`.csv` / `.xlsx` / `.xls` marksheets), `jspdf` (PDF generation)

---

## Project Structure

```text
├── server.ts                    # Express server, API routes (/api/health, /api/ml/recommend, /api/counselor/chat) & Vite dev middleware
├── firestore.rules              # Hardened Firestore security rules (owner-only, schema-validated)
├── firebase-blueprint.json      # Firestore collection & schema blueprint
├── security_spec.md             # Data access & validation specification
├── package.json
├── .env.example                 # Environment variable template
└── src/
    ├── App.tsx                  # Root router & ErrorBoundary
    ├── index.css                # Tailwind CSS global styles & typography
    ├── context/
    │   └── CareerContext.tsx    # Centralized workspace state, Demo Mode & Firestore sync
    ├── data/
    │   └── careerCatalog.ts     # Career tracks, assessment questions, courses, market insights & demo fixtures
    ├── lib/
    │   └── firebase.ts          # Firebase client initialization & typed Firestore CRUD helpers
    ├── ml/
    │   ├── academicAnalyzer.ts  # Universal academic analyzer, stream templates, validation & XLSX/CSV parser
    │   └── careerEngine.ts      # Explainable career matching & skill gap scoring engine
    ├── types/
    │   └── career.ts            # Shared TypeScript interfaces & route types
    ├── utils/
    │   └── pdfReport.ts         # Career Guidance & Academic Performance PDF generators
    └── components/
        ├── LandingPage.tsx
        ├── AuthView.tsx
        ├── SidebarLayout.tsx
        ├── ProgressView.tsx
        ├── OnboardingView.tsx
        ├── AssessmentView.tsx
        ├── AcademicAnalyzerView.tsx
        ├── CareerDnaView.tsx
        ├── RecommendationsView.tsx
        ├── SkillGapView.tsx
        ├── RoadmapView.tsx
        ├── CounselorView.tsx
        ├── CoursesView.tsx
        ├── InsightsView.tsx
        ├── ReportView.tsx
        └── ErrorBoundary.tsx
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- Optional: A Gemini API key (`GEMINI_API_KEY`) for live AI Career Mentor conversations
- Optional: Firebase configuration in `firebase-applet-config.json` for Google Sign-In and cloud persistence (Demo Mode works out of the box)

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and configure your server-side secrets:

```bash
cp .env.example .env
```

- `GEMINI_API_KEY` — Server-side Gemini API key (never exposed to client code)
- `APP_URL` — Public application URL
- `PORT` — Server port (defaults to `3000`)

### Development & Verification

```bash
# Start full-stack Express + Vite dev server on port 3000
npm run dev

# Type-check with TypeScript
npm run lint

# Build frontend bundle for production
npm run build

# Start production server
npm start
```

---

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server status, Gemini configuration readiness, and active ML engine descriptor. |
| `POST` | `/api/ml/recommend` | Computes explainable career recommendations from profile, 9-dimension scores, and optional academic summary. |
| `POST` | `/api/counselor/chat` | Sends contextual career mentoring prompts to Gemini using server-side credentials. |
