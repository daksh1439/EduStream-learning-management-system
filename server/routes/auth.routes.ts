import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { User, UserRole } from '../../src/types/index';

export const authRouter = Router();

// POST /api/auth/login
authRouter.post('/login', (req: Request, res: Response) => {
  const { email, password, role } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const trimmedEmail = email.trim().toLowerCase();
  const users = db.users;

  let found = users.find(
    (u) => u.email.toLowerCase() === trimmedEmail && (!role || u.role === role)
  );

  if (found) {
    return res.json({
      success: true,
      user: found,
      token: `token_${found.id}_${Date.now()}`,
    });
  }

  // Auto-provision demo learner/instructor if new email is used
  const newUser: User = {
    id: `user-${Date.now()}`,
    name: email.split('@')[0],
    email: trimmedEmail,
    role: (role as UserRole) || 'student',
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedEmail)}`,
    createdAt: new Date().toISOString(),
    bio: role === 'instructor' ? 'Course Instructor' : 'Software Engineering Student',
    headline: role === 'instructor' ? 'Instructor @ EduStream' : 'Student',
  };

  users.push(newUser);
  db.save();

  return res.json({
    success: true,
    user: newUser,
    token: `token_${newUser.id}_${Date.now()}`,
  });
});

// POST /api/auth/register
authRouter.post('/register', (req: Request, res: Response) => {
  const { name, email, role, bio, headline } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email are required' });
  }

  const trimmedEmail = email.trim().toLowerCase();
  const existing = db.users.find((u) => u.email.toLowerCase() === trimmedEmail);
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const userRole: UserRole = role === 'instructor' ? 'instructor' : 'student';
  const newUser: User = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: trimmedEmail,
    role: userRole,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(trimmedEmail)}`,
    bio: bio || (userRole === 'instructor' ? 'Course Instructor' : 'Student'),
    headline: headline || (userRole === 'instructor' ? 'Instructor @ EduStream' : 'Student'),
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.save();

  return res.status(201).json({
    success: true,
    user: newUser,
    token: `token_${newUser.id}_${Date.now()}`,
  });
});

// GET /api/auth/me
authRouter.get('/me', (req: Request, res: Response) => {
  const userId = req.headers['x-user-id'] as string || req.query.userId as string;
  if (!userId) {
    // Return first student as default demo user
    return res.json({ user: db.users[0] || null });
  }

  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ user });
});

// PATCH /api/auth/profile
authRouter.patch('/profile', (req: Request, res: Response) => {
  const userId = req.headers['x-user-id'] as string || req.body.userId;
  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const userIndex = db.users.findIndex((u) => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const updates = req.body;
  delete updates.id; // Prevent overwriting ID

  db.users[userIndex] = {
    ...db.users[userIndex],
    ...updates,
  };
  db.save();

  return res.json({ success: true, user: db.users[userIndex] });
});
