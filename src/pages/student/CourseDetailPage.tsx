import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Course, Lesson } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StarRating } from '../../components/common/StarRating';
import { Badge } from '../../components/common/Badge';
import { CheckoutModal } from '../../components/payment/CheckoutModal';
import { Modal } from '../../components/common/Modal';
import { SafeImage } from '../../components/common/SafeImage';
import { getYouTubeVideoId } from '../../components/course/VideoPlayer';
import { resolveYouTubeVideoId } from '../../data/videoConfig';
import {
  Clock,
  BookOpen,
  Award,
  ShieldCheck,
  CheckCircle2,
  Play,
  PlayCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  Video,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const CourseDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { currentUser } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewLesson, setPreviewLesson] = useState<Lesson | null>(null);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (slug) loadCourse();
  }, [slug, currentUser?.id]);

  const loadCourse = async () => {
    if (!slug) return;
    const data = await api.courses.getBySlug(slug);
    setCourse(data);

    if (data) {
      // Check enrollment
      if (currentUser) {
        const enrolled = await api.enrollments.checkEnrollment(data.id, currentUser.id);
        setIsEnrolled(!!enrolled);
      } else {
        setIsEnrolled(false);
      }

      // Expand first 2 sections by default
      const initialExpanded: Record<string, boolean> = {};
      data.sections?.forEach((sec, idx) => {
        initialExpanded[sec.id] = idx < 2;
      });
      setExpandedSections(initialExpanded);
    }
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleOpenPreview = (lesson: Lesson) => {
    setPreviewLesson(lesson);
    setPreviewModalOpen(true);
  };

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Loading course syllabus...</p>
      </div>
    );
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours === 0) return `${minutes} minutes`;
    return `${hours} hrs ${minutes > 0 ? `${minutes} mins` : ''}`;
  };

  const lessonIconMap = {
    video: <Video size={14} className="text-indigo-600" />,
    quiz: <HelpCircle size={14} className="text-amber-600" />,
    assignment: <FileText size={14} className="text-purple-600" />,
  };

  return (
    <div className="pb-20">
      {/* Dark Hero Banner */}
      <section className="bg-slate-900 text-white pt-12 pb-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
          {/* Left 2 Cols: Title, Instructor, Metrics */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="purple" size="sm">
                {course.category}
              </Badge>
              <Badge variant="secondary" size="sm">
                {course.level} Level
              </Badge>
              <span className="text-xs text-slate-400">
                Last updated {new Date(course.updatedAt).toLocaleDateString()}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              {course.title}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              {course.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-300 pt-2">
              <StarRating rating={course.avgRating} totalRatings={course.totalRatings} size={15} />
              <span>•</span>
              <span className="font-semibold text-white">
                {course.enrollCount.toLocaleString()} learners enrolled
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} className="text-indigo-400" />
                {formatDuration(course.totalDurationSec)} on-demand video
              </span>
            </div>

            {/* Instructor Quick Card */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-800">
              <SafeImage
                src={course.instructor.avatar}
                alt={course.instructor.name}
                fallbackType="avatar"
                className="w-10 h-10 rounded-full object-cover ring-2 ring-indigo-500/40"
              />
              <div className="text-xs">
                <p className="font-bold text-white text-sm">{course.instructor.name}</p>
                <p className="text-slate-400">{course.instructor.headline}</p>
              </div>
            </div>
          </div>

          {/* Right Col: Desktop Floating Purchase / Enrollment Box */}
          <div className="bg-white text-slate-900 rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-5 lg:-mb-32 z-20">
            {/* Preview Video / Thumbnail */}
            <div
              onClick={() => {
                setPreviewLesson({
                  id: 'preview-trailer',
                  sectionId: '',
                  courseId: course.id,
                  title: `${course.title} - Official Preview`,
                  type: 'video',
                  youtubeVideoId: resolveYouTubeVideoId({ streamUrl: course.previewVideoUrl }) || undefined,
                  streamUrl: course.previewVideoUrl,
                  durationSec: 596,
                  order: 0,
                  isPreview: true,
                });
                setPreviewModalOpen(true);
              }}
              className="relative aspect-video rounded-2xl overflow-hidden cursor-pointer group shadow-md"
            >
              <SafeImage
                src={course.thumbnail}
                alt={course.title}
                fallbackType="course"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-white text-indigo-600 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                  <Play size={24} className="ml-1 fill-indigo-600" />
                </div>
              </div>
              <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[11px] font-bold text-white">
                Watch Free Preview Trailer
              </span>
            </div>

            {/* Price */}
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-slate-900">
                  {course.price === 0 ? 'Free' : `₹${course.price.toLocaleString()}`}
                </span>
                {course.originalPrice > course.price && (
                  <span className="text-sm text-slate-400 line-through">
                    ₹{course.originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                50% Off Limited Time
              </span>
            </div>

            {/* Action CTA */}
            {isEnrolled ? (
              <Link
                to={`/learn/${course.id}`}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-2"
              >
                <PlayCircle size={18} />
                <span>Go to Course Player</span>
              </Link>
            ) : (
              <button
                onClick={() => setCheckoutOpen(true)}
                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles size={16} className="text-amber-300" />
                <span>Enroll Now & Start Learning</span>
              </button>
            )}

            <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} className="text-emerald-600" />
                <span>30-Day Money-Back Guarantee</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-indigo-600" />
                <span>Full Lifetime Access (Web & Mobile)</span>
              </div>
              <div className="flex items-center gap-2">
                <Award size={14} className="text-purple-600" />
                <span>Accredited Certificate of Completion Included</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Details & Curriculum Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* What you'll learn */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
            <h2 className="text-xl font-black text-slate-900">What You Will Master</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {course.learningObjectives.map((obj, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-700">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{obj}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum / Syllabus Accordion */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">Course Curriculum</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {course.sectionsCount} sections • {course.lessonsCount} lessons •{' '}
                  {formatDuration(course.totalDurationSec)} total length
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {(course.sections || []).map((sec, secIdx) => {
                const isExpanded = !!expandedSections[sec.id];
                return (
                  <div
                    key={sec.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
                  >
                    {/* Section Header Accordion Trigger */}
                    <button
                      onClick={() => toggleSection(sec.id)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        {isExpanded ? (
                          <ChevronUp size={16} className="text-slate-400" />
                        ) : (
                          <ChevronDown size={16} className="text-slate-400" />
                        )}
                        <span className="font-bold text-slate-900 text-sm">{sec.title}</span>
                      </div>
                      <span className="text-xs text-slate-500 font-medium shrink-0">
                        {sec.lessons.length} {sec.lessons.length === 1 ? 'lesson' : 'lessons'}
                      </span>
                    </button>

                    {/* Lessons list */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 bg-slate-50/40">
                        {sec.lessons.map((lesson) => (
                          <div
                            key={lesson.id}
                            className="px-5 py-3 flex items-center justify-between text-xs hover:bg-white transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="p-1.5 rounded-lg bg-slate-100 shrink-0">
                                {lessonIconMap[lesson.type]}
                              </span>
                              <span className="font-medium text-slate-800 truncate">
                                {lesson.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              {lesson.isPreview ? (
                                <button
                                  onClick={() => handleOpenPreview(lesson)}
                                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  <PlayCircle size={13} />
                                  <span>Preview</span>
                                </button>
                              ) : isEnrolled ? (
                                <Link
                                  to={`/learn/${course.id}?lesson=${lesson.id}`}
                                  className="text-xs font-bold text-emerald-600 hover:underline"
                                >
                                  Start
                                </Link>
                              ) : (
                                <Lock size={12} className="text-slate-400" />
                              )}
                              <span className="text-slate-400 font-mono text-[11px]">
                                {Math.floor(lesson.durationSec / 60)}m
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Requirements & Description */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
            <h2 className="text-xl font-black text-slate-900">Course Overview</h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {course.description}
            </p>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">Prerequisites & Requirements</h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {course.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        course={course}
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        onSuccess={() => setIsEnrolled(true)}
      />

      {/* Free Preview Video Modal */}
      {previewLesson && (
        <Modal
          isOpen={previewModalOpen}
          onClose={() => setPreviewModalOpen(false)}
          title={previewLesson.title}
          maxWidth="3xl"
        >
          <div className="space-y-4">
            <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-lg">
              {resolveYouTubeVideoId(previewLesson) ? (
                <iframe
                  key={resolveYouTubeVideoId(previewLesson)!}
                  src={`https://www.youtube.com/embed/${resolveYouTubeVideoId(previewLesson)}`}
                  title={previewLesson.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : previewLesson.streamUrl && previewLesson.streamUrl.trim() !== '' ? (
                <video
                  src={previewLesson.streamUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-900 text-white">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3 text-indigo-400">
                    <Clock size={24} />
                  </div>
                  <h4 className="text-base font-bold mb-1">Video coming soon</h4>
                  <p className="text-xs text-slate-400 max-w-sm">
                    The preview video for this lesson is currently being prepared. Check back shortly!
                  </p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Sample lesson available for free prospective preview</span>
              <button
                onClick={() => {
                  setPreviewModalOpen(false);
                  setCheckoutOpen(true);
                }}
                className="px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Enroll to Unlock Full Curriculum
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
