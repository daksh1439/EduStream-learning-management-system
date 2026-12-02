import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authRouter } from './routes/auth.routes';
import { coursesRouter } from './routes/courses.routes';
import { enrollmentsRouter } from './routes/enrollments.routes';
import { videoRouter } from './routes/video.routes';
import { progressRouter } from './routes/progress.routes';
import { quizzesRouter } from './routes/quizzes.routes';
import { notesRouter } from './routes/notes.routes';
import { discussionsRouter } from './routes/discussions.routes';
import { adminRouter } from './routes/admin.routes';
import { systemRouter } from './routes/system.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (req.path.startsWith('/api')) {
      console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// Mount API routes
app.use('/api/auth', authRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/enrollments', enrollmentsRouter);
app.use('/api/video', videoRouter);
app.use('/api/progress', progressRouter);
app.use('/api/quizzes', quizzesRouter);
app.use('/api/notes', notesRouter);
app.use('/api/discussions', discussionsRouter);
app.use('/api/admin', adminRouter);
app.use('/api/system', systemRouter);
app.use('/api', systemRouter); // For /api/health

// Fallback error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err?.message });
});

const server = app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 EduStream LMS Backend Server running on: http://localhost:${PORT}`);
  console.log(`📡 Healthcheck: http://localhost:${PORT}/api/health`);
  console.log(`======================================================\n`);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Port ${PORT} is already in use by another active instance.`);
  } else {
    console.error('Server listen error:', err);
  }
});
