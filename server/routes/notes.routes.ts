import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { TimestampedNote } from '../../src/types/index';

export const notesRouter = Router();

// GET /api/notes/:courseId?lessonId=...
notesRouter.get('/:courseId', (req: Request, res: Response) => {
  const { courseId } = req.params;
  const { lessonId } = req.query;

  const list = db.notes
    .filter((n) => n.courseId === courseId && (!lessonId || n.lessonId === lessonId))
    .sort((a, b) => a.timestampSec - b.timestampSec);

  return res.json(list);
});

// POST /api/notes
notesRouter.post('/', (req: Request, res: Response) => {
  const { userId, courseId, lessonId, timestampSec, text } = req.body;
  if (!courseId || !lessonId || !text) {
    return res.status(400).json({ error: 'courseId, lessonId, and text are required' });
  }

  const newNote: TimestampedNote = {
    id: `note-${Date.now()}`,
    userId: userId || 'user-student-1',
    courseId,
    lessonId,
    timestampSec: Math.floor(timestampSec || 0),
    text: String(text).trim(),
    createdAt: new Date().toISOString(),
  };

  db.notes.push(newNote);
  db.save();

  return res.status(201).json(newNote);
});

// DELETE /api/notes/:id
notesRouter.delete('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const initialLength = db.notes.length;
  const filtered = db.notes.filter((n) => n.id !== id);

  if (filtered.length !== initialLength) {
    // Replace array content in db.notes
    db.notes.length = 0;
    db.notes.push(...filtered);
    db.save();
  }

  return res.json({ success: true });
});
