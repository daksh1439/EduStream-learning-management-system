import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { InstructorPayout, UserRole } from '../../src/types/index';

export const adminRouter = Router();

// GET /api/admin/revenue-report
adminRouter.get('/revenue-report', (_req: Request, res: Response) => {
  // Compute dynamically based on actual transactions
  const txs = db.transactions;
  const totalGross = txs.reduce((acc, t) => acc + (t.status === 'success' ? t.amount : 0), 0);
  const platformCut = Math.round(totalGross * 0.2);
  const instructorLiabilities = totalGross - platformCut;

  const totalPaidOut = db.payouts
    .filter((p) => p.status === 'paid')
    .reduce((acc, p) => acc + p.amount, 0);

  const pendingPayouts = db.payouts
    .filter((p) => p.status === 'pending')
    .reduce((acc, p) => acc + p.amount, 0);

  const report = {
    ...db.adminReport,
    totalGrossRevenue: Math.max(db.adminReport.totalGrossRevenue, totalGross),
    platformFeeRevenue: Math.max(db.adminReport.platformFeeRevenue, platformCut),
    totalInstructorPayouts: Math.max(db.adminReport.totalInstructorPayouts, totalPaidOut),
    pendingPayouts,
    totalEnrollments: db.enrollments.length,
    totalCourses: db.courses.length,
    totalStudents: db.users.filter((u) => u.role === 'student').length,
    totalInstructors: db.users.filter((u) => u.role === 'instructor').length,
  };

  return res.json(report);
});

// GET /api/admin/transactions
adminRouter.get('/transactions', (_req: Request, res: Response) => {
  return res.json(db.transactions);
});

// GET /api/admin/payouts
adminRouter.get('/payouts', (req: Request, res: Response) => {
  const { instructorId } = req.query;
  let list = db.payouts;
  if (instructorId) {
    list = list.filter((p) => p.instructorId === instructorId);
  }
  return res.json(list);
});

// POST /api/admin/payouts/request
adminRouter.post('/payouts/request', (req: Request, res: Response) => {
  const { instructorId, instructorName, amount, payoutMethod } = req.body;
  if (!instructorId || !amount) {
    return res.status(400).json({ error: 'instructorId and amount are required' });
  }

  const newPayout: InstructorPayout = {
    id: `payout-${Date.now()}`,
    instructorId,
    instructorName: instructorName || 'Instructor',
    amount: Number(amount),
    currency: 'INR',
    status: 'pending',
    payoutMethod: payoutMethod || 'Bank Transfer',
    requestedAt: new Date().toISOString(),
  };

  db.payouts.unshift(newPayout);
  db.save();

  return res.status(201).json(newPayout);
});

// POST /api/admin/payouts/:id/process
adminRouter.post('/payouts/:id/process', (req: Request, res: Response) => {
  const { id } = req.params;
  const payout = db.payouts.find((p) => p.id === id);
  if (!payout) {
    return res.status(404).json({ error: 'Payout request not found' });
  }

  payout.status = 'paid';
  payout.processedAt = new Date().toISOString();
  payout.transactionRef = `TX-PAYOUT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
  db.save();

  return res.json({ success: true, payout });
});

// GET /api/admin/users
adminRouter.get('/users', (_req: Request, res: Response) => {
  return res.json(db.users);
});

// PATCH /api/admin/users/:id/role
adminRouter.patch('/users/:id/role', (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;
  const user = db.users.find((u) => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  user.role = role as UserRole;
  db.save();

  return res.json({ success: true, user });
});
