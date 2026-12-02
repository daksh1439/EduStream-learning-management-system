import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Course, Enrollment } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { ProgressBar } from '../../components/common/ProgressBar';
import { CertificateModal } from '../../components/course/CertificateModal';
import { SafeImage } from '../../components/common/SafeImage';
import {
  BookOpen,
  Award,
  PlayCircle,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export const MyLearningPage: React.FC = () => {
  const { currentUser, currentOrGuestUser } = useAuth();
  const user = currentUser || currentOrGuestUser;
  const [enrollments, setEnrollments] = useState<{ enrollment: Enrollment; course: Course }[]>([]);
  const [activeTab, setActiveTab] = useState<'in_progress' | 'completed'>('in_progress');
  const [selectedCertCourse, setSelectedCertCourse] = useState<{
    courseTitle: string;
    instructorName: string;
    certificateId: string;
  } | null>(null);

  useEffect(() => {
    loadUserEnrollments();
  }, [user.id]);

  const loadUserEnrollments = async () => {
    const list = await api.enrollments.listUserEnrollments(user.id);
    setEnrollments(list);
  };

  const inProgressList = enrollments.filter((e) => (e.enrollment.progressPercent || 0) < 100);
  const completedList = enrollments.filter((e) => (e.enrollment.progressPercent || 0) >= 100);

  const displayedList = activeTab === 'in_progress' ? inProgressList : completedList;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">My Learning Studio</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your course progress, resume interactive video lessons, and claim your verified certificates.
          </p>
        </div>

        <Link
          to="/courses"
          className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs rounded-xl border border-indigo-200 transition-colors flex items-center gap-1.5"
        >
          <BookOpen size={14} />
          <span>Browse More Courses</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab('in_progress')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'in_progress'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <PlayCircle size={15} />
          <span>In Progress ({inProgressList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('completed')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'completed'
              ? 'border-indigo-600 text-indigo-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Award size={15} />
          <span>Completed & Certificates ({completedList.length})</span>
        </button>
      </div>

      {/* Enrollments Grid */}
      {displayedList.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-200/90 p-8 space-y-3">
          <BookOpen size={40} className="text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">
            {activeTab === 'in_progress' ? 'No active courses in progress' : 'No completed courses yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {activeTab === 'in_progress'
              ? 'Enroll in any of our masterclasses to start watching signed video lessons.'
              : 'Finish all lessons and pass the final assessment in any course to unlock your verified PDF certificate.'}
          </p>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            <span>Explore Course Catalog</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedList.map(({ enrollment, course }) => {
            const isCompleted = (enrollment.progressPercent || 0) >= 100;
            return (
              <div
                key={enrollment.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video bg-slate-100">
                    <SafeImage
                      src={course.thumbnail}
                      alt={course.title}
                      fallbackType="course"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-xs text-white">
                        {course.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-3">
                    <h3 className="font-bold text-slate-900 text-base line-clamp-2 leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500">Instructor: {course.instructor.name}</p>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-slate-600">Progress</span>
                        <span className={isCompleted ? 'text-emerald-600' : 'text-indigo-600'}>
                          {enrollment.progressPercent}%
                        </span>
                      </div>
                      <ProgressBar
                        progress={enrollment.progressPercent}
                        color={isCompleted ? 'emerald' : 'indigo'}
                        size="md"
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="p-5 pt-0">
                  {isCompleted ? (
                    <button
                      onClick={() =>
                        setSelectedCertCourse({
                          courseTitle: course.title,
                          instructorName: course.instructor.name,
                          certificateId:
                            enrollment.certificateId ||
                            `CERT-EDU-2025-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
                        })
                      }
                      className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Award size={15} />
                      <span>View & Download Certificate</span>
                    </button>
                  ) : (
                    <Link
                      to={`/learn/${course.id}`}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <PlayCircle size={15} />
                      <span>Resume Learning</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Certificate Modal */}
      {selectedCertCourse && (
        <CertificateModal
          isOpen={!!selectedCertCourse}
          onClose={() => setSelectedCertCourse(null)}
          studentName={user.name}
          courseTitle={selectedCertCourse.courseTitle}
          instructorName={selectedCertCourse.instructorName}
          certificateId={selectedCertCourse.certificateId}
        />
      )}
    </div>
  );
};
