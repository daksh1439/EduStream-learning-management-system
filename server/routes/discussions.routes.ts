import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { LessonDiscussion, User } from '../../src/types/index';

export const discussionsRouter = Router();

// GET /api/discussions/:courseId?lessonId=...
discussionsRouter.get('/:courseId', (req: Request, res: Response) => {
  const { courseId } = req.params;
  const { lessonId } = req.query;

  const list = db.discussions
    .filter((d) => d.courseId === courseId && (!lessonId || d.lessonId === lessonId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return res.json(list);
});

// POST /api/discussions
discussionsRouter.post('/', (req: Request, res: Response) => {
  const { courseId, lessonId, user, title, content, timestampSec } = req.body;
  if (!courseId || !lessonId || !title || !content || !user) {
    return res.status(400).json({ error: 'Missing required discussion fields' });
  }

  const newQuestion: LessonDiscussion = {
    id: `disc-${Date.now()}`,
    courseId,
    lessonId,
    userId: user.id,
    userName: user.name,
    userAvatar: user.avatar,
    userRole: user.role,
    title: title.trim(),
    content: content.trim(),
    timestampSec: timestampSec ? Math.floor(timestampSec) : undefined,
    upvotes: 0,
    createdAt: new Date().toISOString(),
    replies: [],
  };

  db.discussions.unshift(newQuestion);
  db.save();

  return res.status(201).json(newQuestion);
});

// POST /api/discussions/:id/replies
discussionsRouter.post('/:id/replies', (req: Request, res: Response) => {
  const { id } = req.params;
  const { user, content } = req.body;
  if (!user || !content) {
    return res.status(400).json({ error: 'User and reply content are required' });
  }

  const question = db.discussions.find((d) => d.id === id);
  if (!question) {
    return res.status(404).json({ error: 'Discussion question not found' });
  }

  const isInstructor = user.role === 'instructor' || user.role === 'admin';
  question.replies.push({
    id: `rep-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userAvatar: user.avatar,
    userRole: user.role,
    content: content.trim(),
    isInstructorResponse: isInstructor,
    createdAt: new Date().toISOString(),
  });

  db.save();

  return res.status(201).json({ success: true, question });
});

// POST /api/discussions/:id/upvote
discussionsRouter.post('/:id/upvote', (req: Request, res: Response) => {
  const { id } = req.params;
  const question = db.discussions.find((d) => d.id === id);
  if (!question) {
    return res.status(404).json({ error: 'Discussion question not found' });
  }

  question.hasUpvoted = !question.hasUpvoted;
  question.upvotes += question.hasUpvoted ? 1 : -1;
  db.save();

  return res.json({ success: true, upvotes: question.upvotes, hasUpvoted: question.hasUpvoted });
});
