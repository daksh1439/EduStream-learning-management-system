import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Course } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/common/Modal';
import { SafeImage } from '../../components/common/SafeImage';
import {
  Plus,
  BookOpen,
  Edit,
  Eye,
  Clock,
  Users,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const ManageCoursesPage: React.FC = () => {
  const { currentUser, currentOrGuestUser } = useAuth();
  const user = currentUser || currentOrGuestUser;
  const navigate = useNavigate();

  const [courses, setCourses] = useState<Course[]>([]);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // New course form
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('System Design');
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [price, setPrice] = useState('2999');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadCourses();
  }, [user.id]);

  const loadCourses = async () => {
    const list = await api.courses.list({ status: undefined });
    setCourses(list);
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setCreating(true);
    try {
      const created = await api.courses.createCourse({
        instructorId: user.id,
        instructor: {
          id: user.id,
          name: user.name,
          avatar: user.avatar,
          bio: user.bio || 'Author & Architect',
          headline: user.headline || 'Staff Architect',
        },
        title: title.trim(),
        subtitle: subtitle.trim(),
        category,
        level,
        price: parseInt(price) || 0,
        originalPrice: (parseInt(price) || 0) * 2,
        sections: [
          {
            id: `sec-${Date.now()}`,
            courseId: '',
            title: 'Section 1: Course Introduction & Architecture',
            order: 1,
            lessons: [
              {
                id: `les-${Date.now()}`,
                sectionId: '',
                courseId: '',
                title: '1. Welcome & Environment Setup',
                type: 'video',
                durationSec: 600,
                order: 1,
                isPreview: true,
                streamUrl:
                  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
              },
            ],
          },
        ],
      });

      setCreating(false);
      setCreateModalOpen(false);
      navigate(`/instructor/courses/edit/${created.id}`);
    } catch (err) {
      console.error(err);
      setCreating(false);
    }
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 size={12} />
            <span>Published</span>
          </span>
        );
      case 'under_review':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
            <AlertCircle size={12} />
            <span>Under Review (Admin Queue)</span>
          </span>
        );
      case 'draft':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            Draft
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Course Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Build curriculum, upload streaming video, organize quizzes, and submit courses for admin review.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Create New Course</span>
        </button>
      </div>

      {/* Courses Table / List */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900 text-base">All Authored Courses</h3>
          <span className="text-xs text-slate-500 font-medium">{courses.length} courses</span>
        </div>

        <div className="divide-y divide-slate-100">
          {courses.map((course) => (
            <div
              key={course.id}
              className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 hover:bg-slate-50/50 transition-colors"
            >
              {/* Course Info */}
              <div className="flex items-start gap-4 flex-1">
                <SafeImage
                  src={course.thumbnail}
                  alt={course.title}
                  fallbackType="course"
                  className="w-24 h-16 object-cover rounded-xl shrink-0 shadow-2xs"
                />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {statusBadge(course.status)}
                    <span className="text-xs text-slate-400 font-medium">{course.category}</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{course.title}</h4>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Users size={12} />
                      {course.enrollCount.toLocaleString()} students
                    </span>
                    <span>•</span>
                    <span className="font-semibold text-slate-800">
                      ₹{course.price.toLocaleString()}
                    </span>
                    <span>•</span>
                    <span>{course.sectionsCount} sections</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
                <Link
                  to={`/courses/${course.slug}`}
                  className="px-3.5 py-2 text-slate-600 hover:text-slate-900 text-xs font-semibold rounded-xl hover:bg-slate-100 transition-colors flex items-center gap-1.5"
                >
                  <Eye size={14} />
                  <span>Public Preview</span>
                </Link>

                <Link
                  to={`/instructor/courses/edit/${course.id}`}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Edit size={14} />
                  <span>Curriculum & Videos (@dnd-kit)</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Course Modal */}
      <Modal isOpen={createModalOpen} onClose={() => setCreateModalOpen(false)} maxWidth="lg">
        <form onSubmit={handleCreateCourse} className="space-y-5">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
              Step 1 of 3
            </span>
            <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">Author a New Course</h3>
            <p className="text-xs text-slate-500 mt-1">
              Give your course a compelling title and pricing. You will configure the drag-and-drop curriculum in the next step.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Course Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Advanced Kafka Pipelines & Event Sourcing"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Subtitle / Elevator Pitch</label>
            <textarea
              rows={2}
              placeholder="One or two sentences explaining the core engineering outcome..."
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-indigo-500 bg-white"
              >
                <option value="System Design">System Design</option>
                <option value="Web Development">Web Development</option>
                <option value="AI & Machine Learning">AI & Machine Learning</option>
                <option value="Cloud & DevOps">Cloud & DevOps</option>
                <option value="Design & UI/UX">Design & UI/UX</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Target Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as any)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:border-indigo-500 bg-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Price (INR ₹)</label>
            <input
              type="number"
              min={0}
              step={100}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-mono font-bold"
            />
            <p className="text-[11px] text-slate-400 mt-1">Enter 0 for a free course</p>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating || !title.trim()}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              {creating ? 'Initializing Course...' : 'Proceed to Curriculum Builder'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
