import { Router, Request, Response } from 'express';
import { QuizAttempt } from '../../src/types/index';

export const quizzesRouter = Router();

// POST /api/quizzes/submit
quizzesRouter.post('/submit', (req: Request, res: Response) => {
  const { lessonId, userId, answers, quiz } = req.body;
  if (!quiz || !quiz.questions) {
    return res.status(400).json({ error: 'Quiz data is required' });
  }

  let correct = 0;
  quiz.questions.forEach((q: { id: string; correctOptionIndex: number }) => {
    if (answers && answers[q.id] === q.correctOptionIndex) {
      correct++;
    }
  });

  const total = quiz.questions.length;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = score >= (quiz.passingScorePercent || 70);

  const attempt: QuizAttempt = {
    id: `attempt-${Date.now()}`,
    lessonId,
    userId: userId || 'user-student-1',
    answers: answers || {},
    score,
    totalQuestions: total,
    passed,
    attemptNo: 1,
    submittedAt: new Date().toISOString(),
  };

  return res.json(attempt);
});
