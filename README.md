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

## 🎬 Real YouTube Course Video Integrations

The video player now natively detects and embeds full, high-quality, permanent educational YouTube courses for all topics, featuring responsive playback, the signed stream security badge, live watch progress syncing, and one-click lesson completion:

1. **System Design & Microservices**:
   - Masterclass Architecture Roadmap: `https://www.youtube.com/watch?v=m8Icp_Cid5o`
   - Apache Kafka & Event-Driven Streaming: `https://www.youtube.com/watch?v=Ch5VhJzaoaI`
   - Redis High-Throughput Caching & Stampedes: `https://www.youtube.com/watch?v=jgpVdJB2sKQ`
2. **Full-Stack React 19 & Next.js 15**:
   - Modern React 19 Architecture: `https://www.youtube.com/watch?v=bMknfKXIFA8`
   - Next.js 15 Server Actions & App Router: `https://www.youtube.com/watch?v=wm5gMKuwSYk`
3. **Autonomous AI Agents & RAG Pipelines**:
   - Autonomous AI Agents Masterclass: `https://www.youtube.com/watch?v=aywZrzNaKjs`
   - Multi-Agent Orchestration & Tool Calling: `https://www.youtube.com/watch?v=b-V5gC0eO94`
   - Vector Databases & RAG: `https://www.youtube.com/watch?v=tcqEUSNCn8I`
4. **DevOps, Kubernetes & Cloud-Native CI/CD**:
   - Docker Containerization Fundamentals: `https://www.youtube.com/watch?v=fqMOX6JJhGo`
   - Kubernetes Complete Course: `https://www.youtube.com/watch?v=X48VuDVv0do`
   - GitHub Actions Automated CI/CD: `https://www.youtube.com/watch?v=R8_veQiYBjI`
5. **UI/UX Design Systems with Figma & Tailwind**:
   - Figma UI/UX Design Essentials: `https://www.youtube.com/watch?v=c9Wg6Cb_YlU`
   - Design Systems & Tokens to Tailwind CSS: `https://www.youtube.com/watch?v=jwCmIBJ8Jtc`
6. **High-Throughput Golang for Financial Ledgers**:
   - Go / Golang Concurrency & Goroutines: `https://www.youtube.com/watch?v=un6ZyFkqFJU`
   - High-Performance Microservices in Go: `https://www.youtube.com/watch?v=yyUHQIec83I`

---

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

## 📡 Backend API Endpoints Reference

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/api/health` | `GET` | Backend healthcheck and database collection counts |
| `/api/auth/login` | `POST` | User authentication & instant demo persona authorization |
| `/api/auth/register` | `POST` | Student or Instructor registration |
| `/api/courses` | `GET` | List courses with filters (`category`, `level`, `price`, `search`, `status`) |
| `/api/courses/:slug` | `GET` | Public course preview with syllabus |
| `/api/courses/:id/learn` | `GET` | Enrolled learner full curriculum with full video stream URLs |
| `/api/courses` | `POST` | Instructor creates new course |
| `/api/courses/:id` | `PUT` | Instructor updates curriculum, sections, and metadata |
| `/api/courses/:id/approve` | `POST` | Platform Admin approves course to `published` |
| `/api/courses/:id/reject` | `POST` | Platform Admin rejects course with revision notes |
| `/api/enrollments/check` | `GET` | Check if user is enrolled in a course |
| `/api/enrollments/my` | `GET` | List all enrolled courses with progress for a user |
| `/api/enrollments/checkout` | `POST` | Process Razorpay / Stripe / UPI purchase & transaction |
| `/api/video/signed-url/:id` | `GET` | Generate cryptographic CloudFront signed stream URL (5-min TTL) |
| `/api/video/presigned-upload` | `POST` | Generate AWS S3 presigned PUT key & BullMQ transcoding job |
| `/api/progress/sync` | `POST` | Throttled watch progress sync & auto-certificate generation (100%) |
| `/api/progress/:courseId` | `GET` | Fetch user lesson progress map for course |
| `/api/quizzes/submit` | `POST` | Submit quiz attempt with automated grading & explanation |
| `/api/notes/:courseId` | `GET` | List timestamped learner notes |
| `/api/notes` | `POST` | Add timestamped note |
| `/api/notes/:id` | `DELETE` | Delete note |
| `/api/discussions/:courseId`| `GET` | List course Q&A questions |
| `/api/discussions` | `POST` | Create question |
| `/api/discussions/:id/replies`| `POST` | Post reply with instructor verification badge |
| `/api/discussions/:id/upvote`| `POST` | Toggle question upvote |
| `/api/admin/revenue-report`| `GET` | Platform GMV, 20% platform cut, and instructor payable breakdown |
| `/api/admin/transactions` | `GET` | Financial transaction audit ledger |
| `/api/admin/payouts` | `GET` | List instructor payout requests |
| `/api/admin/payouts/request`| `POST` | Instructor requests payout (Bank Transfer / UPI) |
| `/api/admin/payouts/:id/process`| `POST`| Admin approves and disburses payout |
| `/api/admin/users` | `GET` | User management directory |
| `/api/admin/users/:id/role`| `PATCH` | Update user role |
| `/api/system/reset` | `POST` | Reset disk database `server/data/db.json` to initial seed state |

---

## 💾 Disk Database Persistence

All mutations are automatically committed to **`E:\lms-platform\server\data\db.json`**.
When the server restarts, all courses created, lessons watched, progress made, transactions executed, notes added, and certificates awarded are **fully preserved on disk**!
