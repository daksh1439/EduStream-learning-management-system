import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Lesson } from '../../src/types/index';

export const videoRouter = Router();

// GET /api/video/signed-url/:lessonId
videoRouter.get('/signed-url/:lessonId', (req: Request, res: Response) => {
  const { lessonId } = req.params;
  const userId = req.headers['x-user-id'] as string || req.query.userId as string;

  let targetLesson: Lesson | null = null;
  let targetCourseId: string | null = null;

  for (const course of db.courses) {
    for (const sec of course.sections || []) {
      const l = sec.lessons.find((les) => les.id === lessonId);
      if (l) {
        targetLesson = l;
        targetCourseId = course.id;
        break;
      }
    }
    if (targetLesson) break;
  }

  if (!targetLesson) {
    return res.status(404).json({ error: 'Lesson not found' });
  }

  // 5-minute CloudFront signed token simulation
  const token = `sig_cf_rsa_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  return res.json({
    streamUrl: targetLesson.streamUrl || 'https://www.youtube.com/watch?v=m8Icp_Cid5o',
    token,
    expiresAt,
    expiresInSeconds: 300,
  });
});

// POST /api/video/presigned-upload
videoRouter.post('/presigned-upload', (req: Request, res: Response) => {
  const { fileName, fileSize } = req.body;
  const sanitized = (fileName || 'video.mp4').replace(/\s+/g, '_');
  const key = `uploads/raw/${Date.now()}_${sanitized}`;

  return res.json({
    uploadUrl: `https://s3.ap-south-1.amazonaws.com/edustream-media-staging/${key}?X-Amz-Signature=mock_sig_${Date.now()}`,
    key,
    jobId: `bullmq_transcode_job_${Date.now()}`,
  });
});
