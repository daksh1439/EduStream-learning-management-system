import React, { useState, useEffect } from 'react';
import { Course } from '../../types';
import { api } from '../../services/api';
import { SafeImage } from '../../components/common/SafeImage';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Eye,
  AlertCircle,
  BookOpen,
  Video,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const CourseApprovalsPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  useEffect(() => {
    loadReviewQueue();
  }, []);

  const loadReviewQueue = async () => {
    const all = await api.courses.list({ status: undefined });
    setCourses(all.filter((c) => c.status === 'under_review'));
  };

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3000);
  };

  const handleApprove = async (courseId: string, title: string) => {
    await api.courses.approveCourse(courseId);
    showToast(`Approved "${title}"! Published to global course catalog.`);
    loadReviewQueue();
  };

  const handleReject = async (courseId: string, title: string) => {
    const reason = prompt('Please enter revision feedback for the instructor:');
    if (reason) {
      await api.courses.rejectCourse(courseId, reason);
      showToast(`Rejected "${title}". Revision notes sent to instructor.`);
      loadReviewQueue();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
            Academic & Security Governance
          </span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
          Course Verification & Approvals
        </h1>
        <p className="text-sm text-slate-500">
          Verify curriculum quality, signed streaming validity, and pricing before courses appear publicly in the catalog.
        </p>
      </div>

      {/* Floating Action Toast */}
      {actionToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{actionToast}</span>
        </div>
      )}

      {/* Review Queue */}
      {courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/90 p-8 space-y-3">
          <CheckCircle2 size={44} className="text-emerald-500 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">Verification Queue is Empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All submitted instructor courses have been evaluated. Newly submitted courses will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {courses.map((course) => {
            const isExpanded = expandedCourseId === course.id;
            return (
              <div
                key={course.id}
                className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden"
              >
                {/* Main Card Overview */}
                <div className="p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="flex items-start gap-5 flex-1">
                    <SafeImage
                      src={course.thumbnail}
                      alt={course.title}
                      fallbackType="course"
                      className="w-28 h-20 object-cover rounded-2xl shrink-0 shadow-xs"
                    />
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          Pending Audit
                        </span>
                        <span className="text-xs text-slate-400 font-medium">{course.category}</span>
                        <span className="text-xs text-slate-400 font-medium">•</span>
                        <span className="text-xs text-slate-400 font-medium">{course.level} Level</span>
                      </div>

                      <h3 className="font-extrabold text-slate-900 text-lg leading-snug">
                        {course.title}
                      </h3>

                      <p className="text-xs text-slate-500 max-w-2xl line-clamp-2">
                        {course.subtitle}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                        <span>Instructor: <strong className="text-slate-800">{course.instructor.name}</strong></span>
                        <span>•</span>
                        <span>Proposed Tuition: <strong className="text-slate-900 font-bold">₹{course.price.toLocaleString()}</strong></span>
                        <span>•</span>
                        <span>{course.sectionsCount} Sections</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end shrink-0">
                    <button
                      onClick={() => setExpandedCourseId(isExpanded ? null : course.id)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Curriculum' : 'Inspect Curriculum'}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <button
                      onClick={() => handleReject(course.id, course.title)}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <XCircle size={14} />
                      <span>Reject & Request Changes</span>
                    </button>

                    <button
                      onClick={() => handleApprove(course.id, course.title)}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} />
                      <span>Approve & Publish</span>
                    </button>
                  </div>
                </div>

                {/* Expanded Inspection Drawer */}
                {isExpanded && (
                  <div className="border-t border-slate-100 p-6 sm:p-8 bg-slate-50/60 space-y-4 animate-in fade-in">
                    <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider text-slate-500">
                      Curriculum Verification Tree
                    </h4>

                    <div className="space-y-3">
                      {(course.sections || []).map((sec, secIdx) => (
                        <div key={sec.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2">
                          <div className="font-bold text-xs text-slate-800">
                            Section {secIdx + 1}: {sec.title}
                          </div>
                          <div className="divide-y divide-slate-100 pl-3">
                            {sec.lessons.map((les) => (
                              <div
                                key={les.id}
                                className="py-2 flex items-center justify-between text-xs text-slate-600"
                              >
                                <div className="flex items-center gap-2">
                                  <Video size={13} className="text-indigo-600" />
                                  <span>{les.title}</span>
                                  {les.isPreview && (
                                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                      Free Preview
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-[11px] text-slate-400">
                                  {Math.floor(les.durationSec / 60)}m
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
