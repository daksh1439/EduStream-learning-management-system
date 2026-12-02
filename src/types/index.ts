export type UserRole = 'student' | 'instructor' | 'admin';

export interface PayoutDetails {
  method: 'bank' | 'upi' | 'paypal';
  accountHolder: string;
  accountNumber?: string;
  ifsc?: string;
  upiId?: string;
  paypalEmail?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  bio?: string;
  headline?: string;
  payoutDetails?: PayoutDetails;
  createdAt: string;
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
export type CourseStatus = 'draft' | 'under_review' | 'published' | 'rejected';
export type LessonType = 'video' | 'quiz' | 'assignment';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  lessonId: string;
  title: string;
  description: string;
  passingScorePercent: number;
  questions: QuizQuestion[];
  timeLimitMinutes?: number;
}

export interface Assignment {
  id: string;
  lessonId: string;
  title: string;
  instructions: string;
  rubric: string;
  starterFilesUrl?: string;
  maxScore: number;
}

export interface LessonResource {
  id: string;
  title: string;
  fileType: string;
  size: string;
  url: string;
}

export interface Lesson {
  id: string;
  sectionId: string;
  courseId: string;
  title: string;
  type: LessonType;
  youtubeVideoId?: string;
  videoKey?: string;
  streamUrl?: string;
  durationSec: number;
  order: number;
  isPreview: boolean;
  description?: string;
  resources?: LessonResource[];
  quizData?: Quiz;
  assignmentData?: Assignment;
}

export interface Section {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  instructorId: string;
  instructor: {
    id: string;
    name: string;
    avatar: string;
    bio: string;
    headline: string;
  };
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  thumbnail: string;
  previewVideoUrl: string;
  price: number;
  originalPrice: number;
  currency: string;
  category: string;
  level: CourseLevel;
  status: CourseStatus;
  avgRating: number;
  totalRatings: number;
  enrollCount: number;
  totalDurationSec: number;
  sectionsCount: number;
  lessonsCount: number;
  learningObjectives: string[];
  requirements: string[];
  updatedAt: string;
  createdAt: string;
  sections?: Section[];
}

export interface Enrollment {
  id: string;
  courseId: string;
  userId: string;
  paymentId: string;
  enrolledAt: string;
  progressPercent: number;
  completedAt?: string;
  certificateId?: string;
}

export interface TimestampedNote {
  id: string;
  userId: string;
  courseId: string;
  lessonId: string;
  timestampSec: number;
  text: string;
  createdAt: string;
}

export interface LessonReply {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: UserRole;
  content: string;
  createdAt: string;
  isInstructorResponse: boolean;
}

export interface LessonDiscussion {
  id: string;
  courseId: string;
  lessonId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: UserRole;
  title: string;
  content: string;
  timestampSec?: number;
  upvotes: number;
  hasUpvoted?: boolean;
  createdAt: string;
  replies: LessonReply[];
}

export interface LessonProgress {
  enrollmentId: string;
  courseId: string;
  lessonId: string;
  watchedSeconds: number;
  lastPositionSec: number;
  isCompleted: boolean;
}

export interface QuizAttempt {
  id: string;
  lessonId: string;
  userId: string;
  answers: Record<string, number>;
  score: number;
  totalQuestions: number;
  passed: boolean;
  attemptNo: number;
  submittedAt: string;
}

export interface AssignmentSubmission {
  id: string;
  lessonId: string;
  userId: string;
  submissionText: string;
  fileUrl?: string;
  fileName?: string;
  score?: number;
  feedback?: string;
  status: 'submitted' | 'graded';
  submittedAt: string;
}

export interface OrderTransaction {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  courseTitle: string;
  amount: number;
  currency: string;
  paymentMethod: 'Razorpay' | 'Stripe' | 'UPI';
  status: 'success' | 'refunded';
  timestamp: string;
  gatewayPaymentId: string;
}

export interface InstructorPayout {
  id: string;
  instructorId: string;
  instructorName: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'paid';
  payoutMethod: string;
  requestedAt: string;
  processedAt?: string;
  transactionRef?: string;
}

export interface MonthlyTrend {
  month: string;
  gross: number;
  platformFee: number;
  instructorShare: number;
  enrollments: number;
}

export interface AdminRevenueReport {
  totalGrossRevenue: number;
  platformFeeRevenue: number;
  totalInstructorPayouts: number;
  pendingPayouts: number;
  totalEnrollments: number;
  totalCourses: number;
  totalStudents: number;
  totalInstructors: number;
  monthlyTrends: MonthlyTrend[];
}
