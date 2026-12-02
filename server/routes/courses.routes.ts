import { Router, Request, Response } from 'express';
import { db } from '../db/database';
import { Course } from '../../src/types/index';

export const coursesRouter = Router();

// GET /api/courses
coursesRouter.get('/', (req: Request, res: Response) => {
  const { category, level, price, search, status } = req.query;
  let list = [...db.courses];

  if (status) {
    list = list.filter((c) => c.status === status);
  } else {
    // Public listing shows published by default
    list = list.filter((c) => c.status === 'published');
  }

  if (category && category !== 'All') {
    list = list.filter(
      (c) => c.category.toLowerCase() === String(category).toLowerCase()
    );
  }

  if (level && level !== 'All') {
    list = list.filter((c) => c.level === level);
  }

  if (price === 'free') {
    list = list.filter((c) => c.price === 0);
  } else if (price === 'paid') {
    list = list.filter((c) => c.price > 0);
  }

  if (search) {
    const q = String(search).toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructor.name.toLowerCase().includes(q)
    );
  }

  return res.json(list);
});

// GET /api/courses/:slug
coursesRouter.get('/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const course = db.courses.find((c) => c.slug === slug || c.id === slug);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  // Public preview version: hide full stream URLs on non-preview lessons for paid courses
  const previewSections = (course.sections || []).map((sec) => ({
    ...sec,
    lessons: sec.lessons.map((les) => ({
      ...les,
      streamUrl: les.isPreview ? les.streamUrl : undefined,
      youtubeVideoId: les.isPreview ? les.youtubeVideoId : undefined,
    })),
  }));

  return res.json({
    ...course,
    sections: previewSections,
  });
});

// GET /api/courses/:id/learn
coursesRouter.get('/:id/learn', (req: Request, res: Response) => {
  const { id } = req.params;
  const userId = req.headers['x-user-id'] as string || req.query.userId as string;

  const course = db.courses.find((c) => c.id === id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  // Check enrollment
  const hasAccess = db.enrollments.some(
    (e) => e.courseId === id && (!userId || e.userId === userId)
  );

  // If user is not enrolled yet, check if course is free or auto-enroll for demo
  if (!hasAccess && userId) {
    // Check if user is instructor or admin
    const user = db.users.find((u) => u.id === userId);
    if (user && (user.role === 'admin' || user.id === course.instructorId)) {
      return res.json(course);
    }
    return res.status(403).json({ error: 'UNAUTHORIZED_ENROLLMENT_REQUIRED' });
  }

  return res.json(course);
});

// POST /api/courses
coursesRouter.post('/', (req: Request, res: Response) => {
  const courseData = req.body as Partial<Course>;
  const title = courseData.title?.trim() || 'Untitled Course';

  const newCourse: Course = {
    id: `course-${Date.now()}`,
    instructorId: courseData.instructorId || 'user-instructor-1',
    instructor: courseData.instructor || {
      id: 'user-instructor-1',
      name: 'Dr. Sarah Chen',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
      bio: 'Staff Systems Architect & Author',
      headline: 'Staff Systems Architect',
    },
    title,
    slug: title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, ''),
    subtitle: courseData.subtitle || '',
    description: courseData.description || '',
    thumbnail:
      courseData.thumbnail ||
      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    previewVideoUrl:
      courseData.previewVideoUrl ||
      'https://www.youtube.com/watch?v=m8Icp_Cid5o',
    price: Number(courseData.price) || 0,
    originalPrice: Number(courseData.originalPrice) || (Number(courseData.price) || 1999) * 2,
    currency: 'INR',
    category: courseData.category || 'Web Development',
    level: courseData.level || 'Intermediate',
    status: 'draft',
    avgRating: 0,
    totalRatings: 0,
    enrollCount: 0,
    totalDurationSec: 0,
    sectionsCount: courseData.sections?.length || 0,
    lessonsCount:
      courseData.sections?.reduce((acc, s) => acc + (s.lessons?.length || 0), 0) || 0,
    learningObjectives: courseData.learningObjectives || [],
    requirements: courseData.requirements || [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    sections: courseData.sections || [],
  };

  db.courses.unshift(newCourse);
  db.save();

  return res.status(201).json(newCourse);
});

// PUT /api/courses/:id
coursesRouter.put('/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body as Partial<Course>;
  const index = db.courses.findIndex((c) => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const existing = db.courses[index];
  const updated: Course = {
    ...existing,
    ...updates,
    sectionsCount: updates.sections ? updates.sections.length : existing.sectionsCount,
    lessonsCount: updates.sections
      ? updates.sections.reduce((acc, s) => acc + (s.lessons?.length || 0), 0)
      : existing.lessonsCount,
    updatedAt: new Date().toISOString(),
  };

  db.courses[index] = updated;
  db.save();

  return res.json(updated);
});

// POST /api/courses/:id/approve
coursesRouter.post('/:id/approve', (req: Request, res: Response) => {
  const { id } = req.params;
  const course = db.courses.find((c) => c.id === id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  course.status = 'published';
  course.updatedAt = new Date().toISOString();
  db.save();

  return res.json({ success: true, course });
});

// POST /api/courses/:id/reject
coursesRouter.post('/:id/reject', (req: Request, res: Response) => {
  const { id } = req.params;
  const { reason } = req.body;
  const course = db.courses.find((c) => c.id === id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  course.status = 'rejected';
  course.updatedAt = new Date().toISOString();
  db.save();

  return res.json({ success: true, course, reason });
});
