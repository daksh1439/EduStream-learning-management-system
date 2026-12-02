import {
  Course,
  Enrollment,
  LessonProgress,
  TimestampedNote,
  LessonDiscussion,
  OrderTransaction,
  InstructorPayout,
  AdminRevenueReport,
  User,
  UserRole,
  QuizAttempt,
  Lesson,
} from '../types';
import {
  initialCourses,
  initialEnrollments,
  initialLessonProgress,
  initialNotes,
  initialDiscussions,
  initialTransactions,
  initialPayouts,
  initialAdminReport,
  initialUsers,
} from '../data/mockData';

const API_BASE = '/api';

// Robust fetch helper with JSON parsing and fallback support
async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
    if (!res.ok) {
      if (res.status === 403) {
        throw new Error('UNAUTHORIZED_ENROLLMENT_REQUIRED');
      }
      return null;
    }
    return await res.json();
  } catch (err: any) {
    if (err.message === 'UNAUTHORIZED_ENROLLMENT_REQUIRED') {
      throw err;
    }
    return null;
  }
}

const STORAGE_KEYS = {
  COURSES: 'edustream_courses',
  ENROLLMENTS: 'edustream_enrollments',
  PROGRESS: 'edustream_progress',
  NOTES: 'edustream_notes',
  DISCUSSIONS: 'edustream_discussions',
  TRANSACTIONS: 'edustream_transactions',
  PAYOUTS: 'edustream_payouts',
  ADMIN_REPORT: 'edustream_admin_report',
  USERS: 'edustream_users',
};

function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save to local storage', err);
  }
}

export const api = {
  // COURSES
  courses: {
    async list(filters?: {
      category?: string;
      level?: string;
      price?: 'all' | 'free' | 'paid';
      search?: string;
      status?: string;
    }): Promise<Course[]> {
      const params = new URLSearchParams();
      if (filters?.category) params.append('category', filters.category);
      if (filters?.level) params.append('level', filters.level);
      if (filters?.price) params.append('price', filters.price);
      if (filters?.search) params.append('search', filters.search);
      if (filters?.status) params.append('status', filters.status);

      const remote = await fetchJson<Course[]>(`/courses?${params.toString()}`);
      if (remote) return remote;

      // Local fallback
      let courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      if (filters?.status) {
        courses = courses.filter((c) => c.status === filters.status);
      } else {
        courses = courses.filter((c) => c.status === 'published');
      }
      if (filters?.category && filters.category !== 'All') {
        courses = courses.filter((c) => c.category.toLowerCase() === filters.category!.toLowerCase());
      }
      if (filters?.level && filters.level !== 'All') {
        courses = courses.filter((c) => c.level === filters.level);
      }
      if (filters?.price === 'free') {
        courses = courses.filter((c) => c.price === 0);
      } else if (filters?.price === 'paid') {
        courses = courses.filter((c) => c.price > 0);
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase().trim();
        courses = courses.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.subtitle.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.instructor.name.toLowerCase().includes(q)
        );
      }
      return courses;
    },

    async getBySlug(slug: string): Promise<Course | null> {
      const remote = await fetchJson<Course>(`/courses/${slug}`);
      if (remote) return remote;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const course = courses.find((c) => c.slug === slug || c.id === slug);
      if (!course) return null;

      const previewSections = (course.sections || []).map((sec) => ({
        ...sec,
        lessons: sec.lessons.map((les) => ({
          ...les,
          streamUrl: les.isPreview ? les.streamUrl : undefined,
        })),
      }));

      return {
        ...course,
        sections: previewSections,
      };
    },

    async getLearnCourse(courseId: string, userId: string): Promise<Course | null> {
      const remote = await fetchJson<Course>(`/courses/${courseId}/learn`, {
        headers: { 'x-user-id': userId },
      });
      if (remote) return remote;

      const enrollments = loadStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, initialEnrollments);
      const hasAccess = enrollments.some((e) => e.courseId === courseId && e.userId === userId);
      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const course = courses.find((c) => c.id === courseId);
      if (!course) return null;

      if (!hasAccess) {
        throw new Error('UNAUTHORIZED_ENROLLMENT_REQUIRED');
      }

      return course;
    },

    async createCourse(courseData: Partial<Course>): Promise<Course> {
      const remote = await fetchJson<Course>('/courses', {
        method: 'POST',
        body: JSON.stringify(courseData),
      });
      if (remote) return remote;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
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
        title: courseData.title || 'Untitled Course',
        slug: (courseData.title || 'untitled-course')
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
        originalPrice: Number(courseData.originalPrice) || Number(courseData.price) * 2 || 2999,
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
          courseData.sections?.reduce((acc, s) => acc + s.lessons.length, 0) || 0,
        learningObjectives: courseData.learningObjectives || [],
        requirements: courseData.requirements || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        sections: courseData.sections || [],
      };

      courses.unshift(newCourse);
      saveStorage(STORAGE_KEYS.COURSES, courses);
      return newCourse;
    },

    async updateCourse(id: string, updates: Partial<Course>): Promise<Course> {
      const remote = await fetchJson<Course>(`/courses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      if (remote) return remote;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const index = courses.findIndex((c) => c.id === id);
      if (index === -1) throw new Error('Course not found');

      const updated = {
        ...courses[index],
        ...updates,
        sectionsCount: updates.sections ? updates.sections.length : courses[index].sectionsCount,
        lessonsCount: updates.sections
          ? updates.sections.reduce((acc, s) => acc + s.lessons.length, 0)
          : courses[index].lessonsCount,
        updatedAt: new Date().toISOString(),
      };

      courses[index] = updated;
      saveStorage(STORAGE_KEYS.COURSES, courses);
      return updated;
    },

    async approveCourse(id: string): Promise<void> {
      const remote = await fetchJson(`/courses/${id}/approve`, { method: 'POST' });
      if (remote) return;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const course = courses.find((c) => c.id === id);
      if (course) {
        course.status = 'published';
        saveStorage(STORAGE_KEYS.COURSES, courses);
      }
    },

    async rejectCourse(id: string, reason: string): Promise<void> {
      const remote = await fetchJson(`/courses/${id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      if (remote) return;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const course = courses.find((c) => c.id === id);
      if (course) {
        course.status = 'rejected';
        saveStorage(STORAGE_KEYS.COURSES, courses);
      }
    },
  },

  // ENROLLMENTS & PAYMENTS
  enrollments: {
    async checkEnrollment(courseId: string, userId: string): Promise<Enrollment | null> {
      const remote = await fetchJson<{ enrolled: boolean; enrollment: Enrollment | null }>(
        `/enrollments/check?courseId=${courseId}&userId=${userId}`
      );
      if (remote) return remote.enrollment;

      const enrollments = loadStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, initialEnrollments);
      return enrollments.find((e) => e.courseId === courseId && e.userId === userId) || null;
    },

    async listUserEnrollments(userId: string): Promise<{ enrollment: Enrollment; course: Course }[]> {
      const remote = await fetchJson<{ enrollment: Enrollment; course: Course }[]>(
        `/enrollments/my?userId=${userId}`,
        { headers: { 'x-user-id': userId } }
      );
      if (remote) return remote;

      const enrollments = loadStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, initialEnrollments);
      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);

      const userEnrollments = enrollments.filter((e) => e.userId === userId);
      return userEnrollments
        .map((enrollment) => {
          const course = courses.find((c) => c.id === enrollment.courseId);
          return course ? { enrollment, course } : null;
        })
        .filter(Boolean) as { enrollment: Enrollment; course: Course }[];
    },

    async processEnrollment(params: {
      courseId: string;
      userId: string;
      userName: string;
      paymentMethod: 'Razorpay' | 'Stripe' | 'UPI';
    }): Promise<Enrollment> {
      const remote = await fetchJson<Enrollment>('/enrollments/checkout', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (remote) return remote;

      const enrollments = loadStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, initialEnrollments);
      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      const transactions = loadStorage<OrderTransaction[]>(STORAGE_KEYS.TRANSACTIONS, initialTransactions);

      const course = courses.find((c) => c.id === params.courseId);
      if (!course) throw new Error('Course not found');

      const existing = enrollments.find(
        (e) => e.courseId === params.courseId && e.userId === params.userId
      );
      if (existing) return existing;

      const paymentId = `pay_${params.paymentMethod.toLowerCase()}_${Date.now()}`;
      const newEnrollment: Enrollment = {
        id: `enroll-${Date.now()}`,
        courseId: params.courseId,
        userId: params.userId,
        paymentId,
        enrolledAt: new Date().toISOString(),
        progressPercent: 0,
      };

      enrollments.unshift(newEnrollment);
      saveStorage(STORAGE_KEYS.ENROLLMENTS, enrollments);

      course.enrollCount += 1;
      saveStorage(STORAGE_KEYS.COURSES, courses);

      const newTx: OrderTransaction = {
        id: `tx-${Date.now()}`,
        userId: params.userId,
        userName: params.userName,
        courseId: course.id,
        courseTitle: course.title,
        amount: course.price,
        currency: 'INR',
        paymentMethod: params.paymentMethod,
        status: 'success',
        timestamp: new Date().toISOString(),
        gatewayPaymentId: paymentId,
      };
      transactions.unshift(newTx);
      saveStorage(STORAGE_KEYS.TRANSACTIONS, transactions);

      return newEnrollment;
    },
  },

  // VIDEO STREAMING & SIGNED URLS
  video: {
    async getSignedStreamUrl(lessonId: string, userId: string): Promise<{
      streamUrl: string;
      token: string;
      expiresAt: string;
      expiresInSeconds: number;
    }> {
      const remote = await fetchJson<{
        streamUrl: string;
        token: string;
        expiresAt: string;
        expiresInSeconds: number;
      }>(`/video/signed-url/${lessonId}`, {
        headers: { 'x-user-id': userId },
      });
      if (remote) return remote;

      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);
      let targetLesson: Lesson | null = null;
      for (const course of courses) {
        for (const sec of course.sections || []) {
          const l = sec.lessons.find((les) => les.id === lessonId);
          if (l) {
            targetLesson = l;
            break;
          }
        }
        if (targetLesson) break;
      }

      if (!targetLesson) {
        throw new Error('Lesson not found');
      }

      const token = `sig_cf_rsa_${Math.random().toString(36).substring(2, 12)}_${Date.now()}`;
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

      return {
        streamUrl: targetLesson.streamUrl || 'https://www.youtube.com/watch?v=m8Icp_Cid5o',
        token,
        expiresAt,
        expiresInSeconds: 300,
      };
    },

    async simulatePresignedUpload(fileName: string, fileSize: number): Promise<{
      uploadUrl: string;
      key: string;
      jobId: string;
    }> {
      const remote = await fetchJson<{
        uploadUrl: string;
        key: string;
        jobId: string;
      }>('/video/presigned-upload', {
        method: 'POST',
        body: JSON.stringify({ fileName, fileSize }),
      });
      if (remote) return remote;

      const key = `uploads/raw/${Date.now()}_${fileName.replace(/\s+/g, '_')}`;
      return {
        uploadUrl: `https://s3.ap-south-1.amazonaws.com/edustream-media-staging/${key}?X-Amz-Signature=mock_sig_99182`,
        key,
        jobId: `bullmq_job_${Date.now()}`,
      };
    },
  },

  // WATCH PROGRESS (THROTTLED)
  progress: {
    async updateProgress(params: {
      enrollmentId: string;
      courseId: string;
      lessonId: string;
      watchedSeconds: number;
      lastPositionSec: number;
      isCompleted: boolean;
    }): Promise<{ progressPercent: number; courseCompleted: boolean; certificateId?: string }> {
      const remote = await fetchJson<{ progressPercent: number; courseCompleted: boolean; certificateId?: string }>(
        '/progress/sync',
        {
          method: 'POST',
          body: JSON.stringify(params),
        }
      );
      if (remote) return remote;

      const allProgress = loadStorage<LessonProgress[]>(STORAGE_KEYS.PROGRESS, initialLessonProgress);
      const enrollments = loadStorage<Enrollment[]>(STORAGE_KEYS.ENROLLMENTS, initialEnrollments);
      const courses = loadStorage<Course[]>(STORAGE_KEYS.COURSES, initialCourses);

      const existingIdx = allProgress.findIndex(
        (p) => p.courseId === params.courseId && p.lessonId === params.lessonId
      );

      if (existingIdx >= 0) {
        allProgress[existingIdx] = {
          ...allProgress[existingIdx],
          watchedSeconds: Math.max(allProgress[existingIdx].watchedSeconds, params.watchedSeconds),
          lastPositionSec: params.lastPositionSec,
          isCompleted: allProgress[existingIdx].isCompleted || params.isCompleted,
        };
      } else {
        allProgress.push({
          enrollmentId: params.enrollmentId,
          courseId: params.courseId,
          lessonId: params.lessonId,
          watchedSeconds: params.watchedSeconds,
          lastPositionSec: params.lastPositionSec,
          isCompleted: params.isCompleted,
        });
      }
      saveStorage(STORAGE_KEYS.PROGRESS, allProgress);

      const course = courses.find((c) => c.id === params.courseId);
      const enrollment = enrollments.find((e) => e.id === params.enrollmentId);

      let progressPercent = 0;
      let courseCompleted = false;
      let certificateId: string | undefined = undefined;

      if (course && enrollment) {
        const totalLessons = course.lessonsCount || 1;
        const completedCount = allProgress.filter(
          (p) => p.courseId === params.courseId && p.isCompleted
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

        saveStorage(STORAGE_KEYS.ENROLLMENTS, enrollments);
      }

      return { progressPercent, courseCompleted, certificateId };
    },

    async getCourseProgress(courseId: string): Promise<Record<string, LessonProgress>> {
      const remote = await fetchJson<Record<string, LessonProgress>>(`/progress/${courseId}`);
      if (remote) return remote;

      const allProgress = loadStorage<LessonProgress[]>(STORAGE_KEYS.PROGRESS, initialLessonProgress);
      const map: Record<string, LessonProgress> = {};
      allProgress
        .filter((p) => p.courseId === courseId)
        .forEach((p) => {
          map[p.lessonId] = p;
        });
      return map;
    },
  },

  // QUIZZES
  quizzes: {
    async submitAttempt(params: {
      lessonId: string;
      userId: string;
      answers: Record<string, number>;
      quiz: { questions: { id: string; correctOptionIndex: number }[]; passingScorePercent: number };
    }): Promise<QuizAttempt> {
      const remote = await fetchJson<QuizAttempt>('/quizzes/submit', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (remote) return remote;

      let correct = 0;
      params.quiz.questions.forEach((q) => {
        if (params.answers[q.id] === q.correctOptionIndex) {
          correct++;
        }
      });

      const total = params.quiz.questions.length;
      const score = Math.round((correct / total) * 100);
      const passed = score >= params.quiz.passingScorePercent;

      const attempt: QuizAttempt = {
        id: `attempt-${Date.now()}`,
        lessonId: params.lessonId,
        userId: params.userId,
        answers: params.answers,
        score,
        totalQuestions: total,
        passed,
        attemptNo: 1,
        submittedAt: new Date().toISOString(),
      };

      return attempt;
    },
  },

  // NOTES (TIMESTAMPED)
  notes: {
    async listNotes(courseId: string, lessonId?: string): Promise<TimestampedNote[]> {
      const remote = await fetchJson<TimestampedNote[]>(
        `/notes/${courseId}${lessonId ? `?lessonId=${lessonId}` : ''}`
      );
      if (remote) return remote;

      const allNotes = loadStorage<TimestampedNote[]>(STORAGE_KEYS.NOTES, initialNotes);
      return allNotes
        .filter((n) => n.courseId === courseId && (!lessonId || n.lessonId === lessonId))
        .sort((a, b) => a.timestampSec - b.timestampSec);
    },

    async addNote(params: {
      userId: string;
      courseId: string;
      lessonId: string;
      timestampSec: number;
      text: string;
    }): Promise<TimestampedNote> {
      const remote = await fetchJson<TimestampedNote>('/notes', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (remote) return remote;

      const allNotes = loadStorage<TimestampedNote[]>(STORAGE_KEYS.NOTES, initialNotes);
      const newNote: TimestampedNote = {
        id: `note-${Date.now()}`,
        userId: params.userId,
        courseId: params.courseId,
        lessonId: params.lessonId,
        timestampSec: Math.floor(params.timestampSec),
        text: params.text,
        createdAt: new Date().toISOString(),
      };
      allNotes.push(newNote);
      saveStorage(STORAGE_KEYS.NOTES, allNotes);
      return newNote;
    },

    async deleteNote(noteId: string): Promise<void> {
      const remote = await fetchJson(`/notes/${noteId}`, { method: 'DELETE' });
      if (remote) return;

      const allNotes = loadStorage<TimestampedNote[]>(STORAGE_KEYS.NOTES, initialNotes);
      saveStorage(
        STORAGE_KEYS.NOTES,
        allNotes.filter((n) => n.id !== noteId)
      );
    },
  },

  // DISCUSSIONS & Q&A
  discussions: {
    async listDiscussions(courseId: string, lessonId?: string): Promise<LessonDiscussion[]> {
      const remote = await fetchJson<LessonDiscussion[]>(
        `/discussions/${courseId}${lessonId ? `?lessonId=${lessonId}` : ''}`
      );
      if (remote) return remote;

      const allDisc = loadStorage<LessonDiscussion[]>(STORAGE_KEYS.DISCUSSIONS, initialDiscussions);
      return allDisc
        .filter((d) => d.courseId === courseId && (!lessonId || d.lessonId === lessonId))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    async createQuestion(params: {
      courseId: string;
      lessonId: string;
      user: User;
      title: string;
      content: string;
      timestampSec?: number;
    }): Promise<LessonDiscussion> {
      const remote = await fetchJson<LessonDiscussion>('/discussions', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (remote) return remote;

      const allDisc = loadStorage<LessonDiscussion[]>(STORAGE_KEYS.DISCUSSIONS, initialDiscussions);
      const newQuestion: LessonDiscussion = {
        id: `disc-${Date.now()}`,
        courseId: params.courseId,
        lessonId: params.lessonId,
        userId: params.user.id,
        userName: params.user.name,
        userAvatar: params.user.avatar,
        userRole: params.user.role,
        title: params.title,
        content: params.content,
        timestampSec: params.timestampSec ? Math.floor(params.timestampSec) : undefined,
        upvotes: 0,
        createdAt: new Date().toISOString(),
        replies: [],
      };
      allDisc.unshift(newQuestion);
      saveStorage(STORAGE_KEYS.DISCUSSIONS, allDisc);
      return newQuestion;
    },

    async addReply(questionId: string, user: User, content: string): Promise<void> {
      const remote = await fetchJson(`/discussions/${questionId}/replies`, {
        method: 'POST',
        body: JSON.stringify({ user, content }),
      });
      if (remote) return;

      const allDisc = loadStorage<LessonDiscussion[]>(STORAGE_KEYS.DISCUSSIONS, initialDiscussions);
      const q = allDisc.find((d) => d.id === questionId);
      if (q) {
        q.replies.push({
          id: `rep-${Date.now()}`,
          userId: user.id,
          userName: user.name,
          userAvatar: user.avatar,
          userRole: user.role,
          content,
          isInstructorResponse: user.role === 'instructor' || user.role === 'admin',
          createdAt: new Date().toISOString(),
        });
        saveStorage(STORAGE_KEYS.DISCUSSIONS, allDisc);
      }
    },

    async toggleUpvote(questionId: string): Promise<void> {
      const remote = await fetchJson(`/discussions/${questionId}/upvote`, { method: 'POST' });
      if (remote) return;

      const allDisc = loadStorage<LessonDiscussion[]>(STORAGE_KEYS.DISCUSSIONS, initialDiscussions);
      const q = allDisc.find((d) => d.id === questionId);
      if (q) {
        q.hasUpvoted = !q.hasUpvoted;
        q.upvotes += q.hasUpvoted ? 1 : -1;
        saveStorage(STORAGE_KEYS.DISCUSSIONS, allDisc);
      }
    },
  },

  // ADMIN & FINANCIAL REPORTS
  admin: {
    async getRevenueReport(): Promise<AdminRevenueReport> {
      const remote = await fetchJson<AdminRevenueReport>('/admin/revenue-report');
      if (remote) return remote;
      return loadStorage<AdminRevenueReport>(STORAGE_KEYS.ADMIN_REPORT, initialAdminReport);
    },

    async listTransactions(): Promise<OrderTransaction[]> {
      const remote = await fetchJson<OrderTransaction[]>('/admin/transactions');
      if (remote) return remote;
      return loadStorage<OrderTransaction[]>(STORAGE_KEYS.TRANSACTIONS, initialTransactions);
    },

    async listPayouts(): Promise<InstructorPayout[]> {
      const remote = await fetchJson<InstructorPayout[]>('/admin/payouts');
      if (remote) return remote;
      return loadStorage<InstructorPayout[]>(STORAGE_KEYS.PAYOUTS, initialPayouts);
    },

    async processPayout(payoutId: string): Promise<void> {
      const remote = await fetchJson(`/admin/payouts/${payoutId}/process`, { method: 'POST' });
      if (remote) return;

      const payouts = loadStorage<InstructorPayout[]>(STORAGE_KEYS.PAYOUTS, initialPayouts);
      const p = payouts.find((item) => item.id === payoutId);
      if (p) {
        p.status = 'paid';
        p.processedAt = new Date().toISOString();
        p.transactionRef = `TX-PAYOUT-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
        saveStorage(STORAGE_KEYS.PAYOUTS, payouts);
      }
    },

    async requestPayout(params: {
      instructorId: string;
      instructorName: string;
      amount: number;
      payoutMethod: string;
    }): Promise<InstructorPayout> {
      const remote = await fetchJson<InstructorPayout>('/admin/payouts/request', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (remote) return remote;

      const payouts = loadStorage<InstructorPayout[]>(STORAGE_KEYS.PAYOUTS, initialPayouts);
      const newPayout: InstructorPayout = {
        id: `payout-${Date.now()}`,
        instructorId: params.instructorId,
        instructorName: params.instructorName,
        amount: params.amount,
        currency: 'INR',
        status: 'pending',
        payoutMethod: params.payoutMethod,
        requestedAt: new Date().toISOString(),
      };
      payouts.unshift(newPayout);
      saveStorage(STORAGE_KEYS.PAYOUTS, payouts);
      return newPayout;
    },

    async listUsers(): Promise<User[]> {
      const remote = await fetchJson<User[]>('/admin/users');
      if (remote) return remote;
      return loadStorage<User[]>(STORAGE_KEYS.USERS, initialUsers);
    },

    async updateUserRole(userId: string, newRole: UserRole): Promise<void> {
      const remote = await fetchJson(`/admin/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      if (remote) return;

      const users = loadStorage<User[]>(STORAGE_KEYS.USERS, initialUsers);
      const u = users.find((user) => user.id === userId);
      if (u) {
        u.role = newRole;
        saveStorage(STORAGE_KEYS.USERS, users);
      }
    },
  },

  // RESET STORE TO INITIAL MOCK DATA
  system: {
    async resetDemoData(): Promise<void> {
      await fetchJson('/system/reset', { method: 'POST' });
      localStorage.removeItem(STORAGE_KEYS.COURSES);
      localStorage.removeItem(STORAGE_KEYS.ENROLLMENTS);
      localStorage.removeItem(STORAGE_KEYS.PROGRESS);
      localStorage.removeItem(STORAGE_KEYS.NOTES);
      localStorage.removeItem(STORAGE_KEYS.DISCUSSIONS);
      localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
      localStorage.removeItem(STORAGE_KEYS.PAYOUTS);
      localStorage.removeItem(STORAGE_KEYS.ADMIN_REPORT);
      localStorage.removeItem(STORAGE_KEYS.USERS);
      window.location.reload();
    },
  },
};
