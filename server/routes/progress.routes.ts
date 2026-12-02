import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { LessonProgress } from '../../src/types/index';

export const progressRouter = Router();

// POST /api/progress/sync
progressRouter.post('/sync', (req: Request, res: Response) => {
  const { enrollmentId, courseId, lessonId, watchedSeconds, lastPositionSec, isCompleted } = req.body;
  if (!courseId || !lessonId) {
    return res.status(400).json({ error: 'courseId and lessonId are required' });
  }

  const existingIdx = db.progress.findIndex(
    (p) => p.courseId === courseId && p.lessonId === lessonId
  );

  if (existingIdx >= 0) {
    db.progress[existingIdx] = {
      ...db.progress[existingIdx],
      watchedSeconds: Math.max(db.progress[existingIdx].watchedSeconds, watchedSeconds || 0),
      lastPositionSec: lastPositionSec || 0,
      isCompleted: db.progress[existingIdx].isCompleted || !!isCompleted,
    };
  } else {
    db.progress.push({
      enrollmentId: enrollmentId || '',
      courseId,
      lessonId,
      watchedSeconds: watchedSeconds || 0,
      lastPositionSec: lastPositionSec || 0,
      isCompleted: !!isCompleted,
    });
  }

  // Recalculate enrollment progress %
  const course = db.courses.find((c) => c.id === courseId);
  const enrollment = db.enrollments.find(
    (e) => (enrollmentId && e.id === enrollmentId) || e.courseId === courseId
  );

  let progressPercent = 0;
  let courseCompleted = false;
  let certificateId: string | undefined = undefined;

  if (course && enrollment) {
    const totalLessons = course.lessonsCount || 1;
    const completedCount = db.progress.filter(
      (p) => p.courseId === courseId && p.isCompleted
    ).length;

    progressPercent = Math.min(100, Math.round((completedCount / totalLessons) * 100));
    enrollment.progressPercent = progressPercent;

    if (progressPercent >= 100 && !enrollment.completedAt) {
      enrollment.completedAt = new Date().toISOString();
      certificateId = `CERT-EDU-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      enrollment.certificateId = certificateId;
      courseCompleted = true;
    } else if (enrollment.certificateId) {
      certificateId = enrollment.certificateId;
      courseCompleted = true;
    }
  }

  db.save();

  return res.json({
    progressPercent,
    courseCompleted,
    certificateId,
  });
});

// GET /api/progress/:courseId
progressRouter.get('/:courseId', (req: Request, res: Response) => {
  const { courseId } = req.params;
  const list = db.progress.filter((p) => p.courseId === courseId);
  const map: Record<string, LessonProgress> = {};
  list.forEach((p) => {
    map[p.lessonId] = p;
  });

  return res.json(map);
});
