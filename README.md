# EduStream LMS — Full-Stack Learning Management System with Video Courses & Payments

> **Enterprise-Grade Full-Stack EdTech Platform**  
> Built with **React 19 + TypeScript + Vite + Tailwind CSS v4** on the frontend, and a **Node.js + Express 5 + TypeScript** backend with disk-persisted database storage, real **YouTube Course Streaming Integrations**, signed CloudFront video security simulation, auto-graded quizzes, 80/20 instructor revenue split, and verified vector PDF certificate issuance.

---

## 🌟 Architecture & Full-Stack Overview

```
E:\lms-platform\
├── server\                       # Full-Fledged Node.js Express Backend
│   ├── db\
│   │   └── database.ts           # Atomic persistent file-based JSON DB engine
│   ├── data\
│   │   └── db.json               # Persisted database on disk (Courses, Enrollments, Progress, Users, etc.)
│   ├── routes\
│   │   ├── auth.routes.ts        # Authentication, Personas, User registration & Profiles
│   │   ├── courses.routes.ts     # Course catalogue, Syllabus preview, Full curriculum & Review queues
│   │   ├── enrollments.routes.ts # Enrollment checks, Checkout processing & Transaction ledgers
│   │   ├── video.routes.ts       # Expiring signed CloudFront tokens & Presigned S3 uploads
│   │   ├── progress.routes.ts    # Throttled watch progress engine & Auto-certificate issuance
│   │   ├── quizzes.routes.ts     # Interactive quiz submission & Automated grading
│   │   ├── notes.routes.ts       # Timestamped learner notes CRUD
│   │   ├── discussions.routes.ts # Q&A discussions, Instructor replies & Community upvoting
│   │   ├── admin.routes.ts       # Platform GMV analytics, Transaction audit ledger & Payout disbursements
│   │   └── system.routes.ts      # Healthcheck & 1-click database seed reset
│   └── index.ts                  # Express application listener on port 5000 with CORS & Request logging
├── src\                          # React 19 Frontend
│   ├── components\               # Modular components (VideoPlayer with YouTube support, CurriculumBuilder, etc.)
│   ├── context\                  # AuthContext with 1-click personas & backend synchronization
│   ├── pages\                    # Student, Instructor, Admin & Auth pages
│   ├── services\api.ts           # Typed REST client connecting to backend /api routes with fallback resilience
│   └── types\index.ts            # Shared TypeScript domain contracts
└── vite.config.ts                # Vite dev server with reverse proxy (/api -> http://localhost:5000)
```

---
## Highlights
<img width="1877" height="842" alt="image" src="https://github.com/user-attachments/assets/2adf900a-3517-4bc2-a298-0d3ca120c164" />

<img width="1786" height="832" alt="image" src="https://github.com/user-attachments/assets/9df347b3-410b-4708-aa05-4b2256690733" />

<img width="1761" height="861" alt="image" src="https://github.com/user-attachments/assets/3806c0d5-b619-454b-8065-69b6ca84e092" />

## 🚀 Running the Full Stack

### Run Both Backend & Frontend Simultaneously
```bash
cd E:\lms-platform
npm run dev
```
This starts:
- 🚀 **Backend Server**: `http://localhost:5000` (API routes, database, healthcheck)
- 💻 **Frontend Client**: `http://localhost:5173` (Vite dev server with automatic `/api` proxy)

### Independent Run Scripts
- **Start Backend Only**: `npm run server`
- **Start Frontend Only**: `npm run client`
- **Verify Production Build**: `npm run build`

---


---

## 💾 Disk Database Persistence

All mutations are automatically committed to **`E:\lms-platform\server\data\db.json`**.
When the server restarts, all courses created, lessons watched, progress made, transactions executed, notes added, and certificates awarded are **fully preserved on disk**!
