import { Router, Request, Response } from 'express';
import { db } from '../db/database';

export const systemRouter = Router();

// GET /api/health
systemRouter.get('/health', (_req: Request, res: Response) => {
  return res.json({
    status: 'ok',
    service: 'EduStream LMS Backend API',
    timestamp: new Date().toISOString(),
    database: {
      coursesCount: db.courses.length,
      usersCount: db.users.length,
      enrollmentsCount: db.enrollments.length,
    },
  });
});

// POST /api/system/reset
systemRouter.post('/reset', (_req: Request, res: Response) => {
  db.resetToDefault();
  return res.json({
    success: true,
    message: 'Database reset to initial demo seeds successfully',
  });
});
