import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Course, Lesson, Section, Enrollment, LessonProgress } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { VideoPlayer } from '../../components/course/VideoPlayer';
import { NotesPanel } from '../../components/course/NotesPanel';
import { DiscussionPanel } from '../../components/course/DiscussionPanel';
import { QuizRunner } from '../../components/course/QuizRunner';
import { AssignmentViewer } from '../../components/course/AssignmentViewer';
import { CertificateModal } from '../../components/course/CertificateModal';
import { ProgressBar } from '../../components/common/ProgressBar';
import {
  ChevronLeft,
  Award,
  CheckCircle2,
  Lock,
  Play,
  FileText,
  HelpCircle,
  Video,
  Download,
  BookOpen,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const LearningPlayerPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedLessonId = searchParams.get('lesson');

  const { currentUser, currentOrGuestUser } = useAuth();
  const user = currentUser || currentOrGuestUser;
  const navigate = useNavigate();

  const [course, setCourse] = useState<Course | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeSection, setActiveSection] = useState<Section | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>({});
  const [currentTime, setCurrentTime] = useState(0);
  const [seekTarget, setSeekTarget] = useState<number | null>(null);

  // Active tab under player
  const [activeTab, setActiveTab] = useState<'notes' | 'discussion' | 'resources' | 'transcript'>(
    'notes'
  );

  // Certificate Modal
  const [certificateOpen, setCertificateOpen] = useState(false);
  const [certificateId, setCertificateId] = useState<string>('');

  // Sidebar expanded sections
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (courseId) loadPlayerData();
  }, [courseId, user.id]);

  const loadPlayerData = async () => {
    if (!courseId) return;

    try {
      // 1. Verify enrollment
      const userEnrollment = await api.enrollments.checkEnrollment(courseId, user.id);
      if (!userEnrollment) {
        // Not enrolled, auto-enroll for seamless demo experience or redirect
        const newEnroll = await api.enrollments.processEnrollment({
          courseId,
          userId: user.id,
          userName: user.name,
          paymentMethod: 'Razorpay',
        });
        setEnrollment(newEnroll);
      } else {
        setEnrollment(userEnrollment);
        if (userEnrollment.certificateId) {
          setCertificateId(userEnrollment.certificateId);
        }
      }

      // 2. Fetch full course content (enrolment gated)
      const data = await api.courses.getLearnCourse(courseId, user.id);
      setCourse(data);

      // 3. Fetch progress map
      const prog = await api.progress.getCourseProgress(courseId);
      setProgressMap(prog);

      if (data && data.sections && data.sections.length > 0) {
        // Expand all sections by default
        const exp: Record<string, boolean> = {};
        data.sections.forEach((s) => {
          exp[s.id] = true;
        });
        setExpandedSections(exp);

        // Select initial lesson: either requested from URL or first incomplete lesson
        let foundLesson: Lesson | null = null;
        let foundSection: Section | null = null;

        if (requestedLessonId) {
          for (const sec of data.sections) {
            const l = sec.lessons.find((les) => les.id === requestedLessonId);
            if (l) {
              foundLesson = l;
              foundSection = sec;
              break;
            }
          }
        }

        if (!foundLesson) {
          // Find first incomplete lesson
          for (const sec of data.sections) {
            for (const les of sec.lessons) {
              if (!prog[les.id]?.isCompleted) {
                foundLesson = les;
                foundSection = sec;
                break;
              }
            }
            if (foundLesson) break;
          }
        }

        // Fallback to first lesson
        if (!foundLesson) {
          foundSection = data.sections[0];
          foundLesson = data.sections[0].lessons[0];
        }

        setActiveSection(foundSection);
        setActiveLesson(foundLesson);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Listen to custom video progress events emitted by VideoPlayer
  useEffect(() => {
    const handleProgressUpdate = async (event: any) => {
      const detail = event.detail;
      if (!enrollment || !courseId) return;

      const res = await api.progress.updateProgress({
        enrollmentId: enrollment.id,
        courseId,
        lessonId: detail.lessonId,
        watchedSeconds: detail.watchedSeconds,
        lastPositionSec: detail.lastPositionSec,
        isCompleted: detail.isCompleted,
      });

      // Update local progress map
      setProgressMap((prev) => ({
        ...prev,
        [detail.lessonId]: {
          enrollmentId: enrollment.id,
          courseId,
          lessonId: detail.lessonId,
          watchedSeconds: detail.watchedSeconds,
          lastPositionSec: detail.lastPositionSec,
          isCompleted: detail.isCompleted,
        },
      }));

      // Update enrollment progress %
      setEnrollment((prev) => (prev ? { ...prev, progressPercent: res.progressPercent } : prev));

      if (res.courseCompleted && res.certificateId) {
        setCertificateId(res.certificateId);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.5 },
        });
      }
    };

    window.addEventListener('edustream_video_progress', handleProgressUpdate);
    return () => window.removeEventListener('edustream_video_progress', handleProgressUpdate);
  }, [enrollment, courseId]);

  const selectLesson = (lesson: Lesson, section: Section) => {
    setActiveLesson(lesson);
    setActiveSection(section);
    setSearchParams({ lesson: lesson.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSeekComplete = React.useCallback(() => {
    setSeekTarget(null);
  }, []);

  const handleLessonCompleted = React.useCallback(() => {
    if (!activeLesson) return;
    setProgressMap((prev) => ({
      ...prev,
      [activeLesson.id]: {
        ...(prev[activeLesson.id] || {
          enrollmentId: enrollment?.id || '',
          courseId: courseId || '',
          lessonId: activeLesson.id,
          watchedSeconds: activeLesson.durationSec,
          lastPositionSec: activeLesson.durationSec,
        }),
        isCompleted: true,
      },
    }));
  }, [activeLesson, enrollment?.id, courseId]);

  if (!course || !activeLesson) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Authorizing streaming credentials...</p>
      </div>
    );
  }

  const lessonTypeIcon = {
    video: <Video size={14} className="text-indigo-600" />,
    quiz: <HelpCircle size={14} className="text-amber-600" />,
    assignment: <FileText size={14} className="text-purple-600" />,
  };

  const progressPercent = enrollment?.progressPercent || 0;
  const isCourseMastered = progressPercent >= 100;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Learning Bar */}
      <header className="bg-slate-900 text-white px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/my-learning"
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0"
            title="Return to My Learning"
          >
            <ChevronLeft size={18} />
          </Link>
          <div className="truncate">
            <h1 className="text-xs sm:text-sm font-bold text-white truncate">{course.title}</h1>
            <p className="text-[11px] text-slate-400 truncate">
              {activeSection?.title} • {activeLesson.title}
            </p>
          </div>
        </div>

        {/* Progress & Certificate Trigger */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right text-xs">
              <span className="font-semibold text-slate-300">Course Progress:</span>{' '}
              <span className="font-bold text-emerald-400">{progressPercent}%</span>
            </div>
            <div className="w-24">
              <ProgressBar progress={progressPercent} color="emerald" size="sm" />
            </div>
          </div>

          {isCourseMastered ? (
            <button
              onClick={() => setCertificateOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer animate-pulse"
            >
              <Award size={15} />
              <span>Claim Certificate</span>
            </button>
          ) : (
            <button
              onClick={() => {
                // If demo user wants to view certificate preview
                setCertificateId(
                  enrollment?.certificateId || `CERT-EDU-${new Date().getFullYear()}-DEMO88`
                );
                setCertificateOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
              title="Certificate unlocks automatically upon 100% completion"
            >
              <Award size={14} className="text-amber-400" />
              <span className="hidden md:inline">Certificate ({progressPercent}%)</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Grid: Player & Side Syllabus Drawer */}
      <div className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Main Player / Quiz Runner / Assignment */}
        <div className="lg:col-span-2 space-y-6">
          {activeLesson.type === 'video' && (
            <VideoPlayer
              key={activeLesson.youtubeVideoId || activeLesson.id}
              lessonId={activeLesson.id}
              courseId={course.id}
              enrollmentId={enrollment?.id}
              youtubeVideoId={activeLesson.youtubeVideoId}
              streamUrl={activeLesson.streamUrl}
              lessonTitle={activeLesson.title}
              initialPositionSec={progressMap[activeLesson.id]?.lastPositionSec || 0}
              onLessonCompleted={handleLessonCompleted}
              seekToTime={seekTarget}
              onSeekComplete={handleSeekComplete}
              isPreview={activeLesson.isPreview}
            />
          )}

          {activeLesson.type === 'quiz' && activeLesson.quizData && (
            <QuizRunner quiz={activeLesson.quizData} onQuizCompleted={handleLessonCompleted} />
          )}

          {activeLesson.type === 'assignment' && activeLesson.assignmentData && (
            <AssignmentViewer
              assignment={activeLesson.assignmentData}
              onSubmitted={handleLessonCompleted}
            />
          )}

          {/* Interactive Player Lower Tabs */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            {/* Tabs Header */}
            <div className="flex items-center border-b border-slate-200 bg-slate-50/50 px-4 text-xs font-bold overflow-x-auto scrollbar-none">
              <button
                onClick={() => setActiveTab('notes')}
                className={`py-3.5 px-4 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'notes'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Timestamped Notes</span>
              </button>
              <button
                onClick={() => setActiveTab('discussion')}
                className={`py-3.5 px-4 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'discussion'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Q&A Discussion</span>
              </button>
              <button
                onClick={() => setActiveTab('resources')}
                className={`py-3.5 px-4 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'resources'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Resources & Code</span>
              </button>
              <button
                onClick={() => setActiveTab('transcript')}
                className={`py-3.5 px-4 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'transcript'
                    ? 'border-indigo-600 text-indigo-700 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>Interactive Transcript</span>
              </button>
            </div>

            {/* Tab Panes */}
            <div className="p-6">
              {activeTab === 'notes' && (
                <NotesPanel
                  courseId={course.id}
                  lessonId={activeLesson.id}
                  currentTime={currentTime}
                  onSeek={(sec) => setSeekTarget(sec)}
                />
              )}

              {activeTab === 'discussion' && (
                <DiscussionPanel
                  courseId={course.id}
                  lessonId={activeLesson.id}
                  currentTime={currentTime}
                  onSeek={(sec) => setSeekTarget(sec)}
                />
              )}

              {activeTab === 'resources' && (
                <div className="space-y-4">
                  <h4 className="font-bold text-slate-900 text-sm">Downloadable Lesson Assets</h4>
                  {activeLesson.resources && activeLesson.resources.length > 0 ? (
                    <div className="space-y-2">
                      {activeLesson.resources.map((res) => (
                        <div
                          key={res.id}
                          className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <FileText size={18} className="text-indigo-600" />
                            <div>
                              <p className="font-bold text-slate-800 text-xs">{res.title}</p>
                              <p className="text-[10px] text-slate-400">
                                {res.fileType} • {res.size}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => alert(`Downloading ${res.title}...`)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition-colors"
                          >
                            <Download size={13} />
                            <span>Download</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-xs text-slate-500">
                      No standalone files for this lesson. Code snippets are included directly in the video.
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'transcript' && (
                <div className="space-y-3 text-xs leading-relaxed text-slate-700 font-sans">
                  <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider mb-2">
                    Click any sentence to jump the video directly to that timestamp:
                  </p>
                  <p
                    onClick={() => setSeekTarget(15)}
                    className="p-2 rounded-lg hover:bg-indigo-50 cursor-pointer transition-colors"
                  >
                    <strong className="text-indigo-600 font-mono">[00:15]</strong> Welcome back
                    engineers. In this module, we will deconstruct the end-to-end architecture of an
                    enterprise video learning platform.
                  </p>
                  <p
                    onClick={() => setSeekTarget(145)}
                    className="p-2 rounded-lg hover:bg-indigo-50 cursor-pointer transition-colors"
                  >
                    <strong className="text-indigo-600 font-mono">[02:25]</strong> Notice why
                    layered controllers, services, and repositories are critical: they prevent leaky
                    database abstractions and ensure high unit test coverage.
                  </p>
                  <p
                    onClick={() => setSeekTarget(310)}
                    className="p-2 rounded-lg hover:bg-indigo-50 cursor-pointer transition-colors"
                  >
                    <strong className="text-indigo-600 font-mono">[05:10]</strong> Secure video
                    delivery is fundamentally about short-lived signed URLs. If an unenrolled visitor
                    scrapes the stream URL, the signature expires in under 5 minutes.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Col: Course Curriculum Playlist Drawer */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <BookOpen size={16} className="text-indigo-600" />
                <span>Course Content</span>
              </h3>
              <span className="text-xs text-slate-500 font-medium">
                {course.sectionsCount} modules
              </span>
            </div>

            {/* Sections List */}
            <div className="space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
              {(course.sections || []).map((section) => {
                const isExpanded = !!expandedSections[section.id];
                return (
                  <div
                    key={section.id}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/40"
                  >
                    {/* Section Header */}
                    <button
                      onClick={() =>
                        setExpandedSections((prev) => ({
                          ...prev,
                          [section.id]: !prev[section.id],
                        }))
                      }
                      className="w-full px-3.5 py-3 flex items-center justify-between text-left hover:bg-slate-100 transition-colors"
                    >
                      <span className="font-bold text-slate-800 text-xs leading-snug flex-1 pr-2">
                        {section.title}
                      </span>
                      {isExpanded ? (
                        <ChevronUp size={15} className="text-slate-400 shrink-0" />
                      ) : (
                        <ChevronDown size={15} className="text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* Lessons */}
                    {isExpanded && (
                      <div className="border-t border-slate-100 divide-y divide-slate-100 bg-white">
                        {section.lessons.map((lesson) => {
                          const isCurrent = activeLesson.id === lesson.id;
                          const isCompleted = !!progressMap[lesson.id]?.isCompleted;

                          return (
                            <button
                              key={lesson.id}
                              onClick={() => selectLesson(lesson, section)}
                              className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left text-xs transition-colors cursor-pointer ${
                                isCurrent
                                  ? 'bg-indigo-50/80 font-bold text-indigo-900 border-l-4 border-indigo-600'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                <div className="shrink-0">
                                  {isCompleted ? (
                                    <CheckCircle2 size={16} className="text-emerald-500 fill-emerald-50" />
                                  ) : isCurrent ? (
                                    <div className="w-4 h-4 rounded-full border-2 border-indigo-600 flex items-center justify-center">
                                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping" />
                                    </div>
                                  ) : (
                                    <div className="w-4 h-4 rounded-full border border-slate-300" />
                                  )}
                                </div>
                                <span className="truncate">{lesson.title}</span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 text-slate-400 text-[11px] font-mono">
                                <span>{Math.floor(lesson.durationSec / 60)}m</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Modal */}
      <CertificateModal
        isOpen={certificateOpen}
        onClose={() => setCertificateOpen(false)}
        studentName={user.name}
        courseTitle={course.title}
        instructorName={course.instructor.name}
        certificateId={certificateId || `CERT-EDU-${new Date().getFullYear()}-DEMO88`}
      />
    </div>
  );
};
