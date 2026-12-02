import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Enrollment, OrderTransaction } from '../../src/types/index';

export const enrollmentsRouter = Router();

// GET /api/enrollments/check?courseId=...&userId=...
enrollmentsRouter.get('/check', (req: Request, res: Response) => {
  const { courseId, userId } = req.query;
  if (!courseId || !userId) {
    return res.status(400).json({ error: 'courseId and userId are required' });
  }

  const enrollment = db.enrollments.find(
    (e) => e.courseId === courseId && e.userId === userId
  );

  return res.json({ enrolled: !!enrollment, enrollment: enrollment || null });
});

// GET /api/enrollments/my?userId=...
enrollmentsRouter.get('/my', (req: Request, res: Response) => {
  const userId = req.headers['x-user-id'] as string || req.query.userId as string;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const userEnrollments = db.enrollments.filter((e) => e.userId === userId);
  const result = userEnrollments
    .map((enrollment) => {
      const course = db.courses.find((c) => c.id === enrollment.courseId);
      return course ? { enrollment, course } : null;
    })
    .filter(Boolean);

  return res.json(result);
});

// POST /api/enrollments/checkout
enrollmentsRouter.post('/checkout', (req: Request, res: Response) => {
  const { courseId, userId, userName, paymentMethod = 'Razorpay' } = req.body;
  if (!courseId || !userId) {
    return res.status(400).json({ error: 'courseId and userId are required' });
  }

  const course = db.courses.find((c) => c.id === courseId);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  // Check if already enrolled
  const existing = db.enrollments.find(
    (e) => e.courseId === courseId && e.userId === userId
  );
  if (existing) {
    return res.json(existing);
  }

  const paymentId = `pay_${paymentMethod.toLowerCase()}_${Date.now()}`;
  const newEnrollment: Enrollment = {
    id: `enroll-${Date.now()}`,
    courseId,
    userId,
    paymentId,
    enrolledAt: new Date().toISOString(),
    progressPercent: 0,
  };

  db.enrollments.unshift(newEnrollment);

  // Increment course enroll count
  course.enrollCount = (course.enrollCount || 0) + 1;

  // Record transaction in ledger
  const newTx: OrderTransaction = {
    id: `tx-${Date.now()}`,
    userId,
    userName: userName || 'Learner',
    courseId: course.id,
    courseTitle: course.title,
    amount: course.price,
    currency: 'INR',
    paymentMethod: paymentMethod as 'Razorpay' | 'Stripe' | 'UPI',
    status: 'success',
    timestamp: new Date().toISOString(),
    gatewayPaymentId: paymentId,
  };
  db.transactions.unshift(newTx);

  db.save();

  return res.status(201).json(newEnrollment);
});
