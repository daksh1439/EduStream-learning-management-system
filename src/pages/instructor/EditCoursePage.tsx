import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Course, Section } from '../../types';
import { api } from '../../services/api';
import { CurriculumBuilder } from '../../components/instructor/CurriculumBuilder';
import { VideoUploader } from '../../components/instructor/VideoUploader';
import { SafeImage } from '../../components/common/SafeImage';
import {
  ChevronLeft,
  Layers,
  Video,
  Settings,
  Save,
  CheckCircle2,
  AlertCircle,
  Eye,
  Send,
} from 'lucide-react';

export const EditCoursePage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();

  const [course, setCourse] = useState<Course | null>(null);
  const [activeTab, setActiveTab] = useState<'curriculum' | 'video_pipeline' | 'settings'>('curriculum');
  const [saveToast, setSaveToast] = useState<string | null>(null);

  // Form states for settings
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [price, setPrice] = useState(0);
  const [description, setDescription] = useState('');
  const [thumbnail, setThumbnail] = useState('');

  useEffect(() => {
    if (courseId) loadCourse();
  }, [courseId]);

  const loadCourse = async () => {
    if (!courseId) return;
    const courses = await api.courses.list({ status: undefined });
    const c = courses.find((item) => item.id === courseId);
    if (c) {
      setCourse(c);
      setTitle(c.title);
      setSubtitle(c.subtitle);
      setPrice(c.price);
      setDescription(c.description);
      setThumbnail(c.thumbnail);
    }
  };

  const showNotification = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3000);
  };

  const handleCurriculumSave = async (updatedSections: Section[]) => {
    if (!courseId) return;
    await api.courses.updateCourse(courseId, { sections: updatedSections });
    showNotification('Curriculum structure saved successfully!');
    loadCourse();
  };

  const handleSettingsSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) return;
    await api.courses.updateCourse(courseId, {
      title,
      subtitle,
      price: Number(price),
      description,
      thumbnail,
    });
    showNotification('Course settings updated!');
    loadCourse();
  };

  const handleSubmitForReview = async () => {
    if (!courseId) return;
    await api.courses.updateCourse(courseId, { status: 'under_review' });
    showNotification('Course submitted for Administrative review!');
    loadCourse();
  };

  if (!course) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Loading course workspace...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <Link
            to="/instructor/courses"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
            title="Back to all courses"
          >
            <ChevronLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-lg">{course.title}</span>
              <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                {course.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {course.sectionsCount} Sections • {course.lessonsCount} Lessons • ₹{course.price.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/courses/${course.slug}`}
            className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Eye size={14} />
            <span>Preview Page</span>
          </Link>

          {course.status === 'draft' && (
            <button
              onClick={handleSubmitForReview}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Send size={14} />
              <span>Submit for Admin Approval</span>
            </button>
          )}
        </div>
      </div>

      {/* Floating Save Toast */}
      {saveToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Workspace Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 text-xs font-bold">
        <button
          onClick={() => setActiveTab('curriculum')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'curriculum'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers size={15} />
          <span>Curriculum Builder (@dnd-kit)</span>
        </button>

        <button
          onClick={() => setActiveTab('video_pipeline')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'video_pipeline'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Video size={15} />
          <span>S3 Video Ingestion & Transcoding</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`pb-3 px-4 border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'settings'
              ? 'border-indigo-600 text-indigo-700 font-extrabold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings size={15} />
          <span>Course Details & Pricing</span>
        </button>
      </div>

      {/* Tab 1: Curriculum Builder */}
      {activeTab === 'curriculum' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6">
          <CurriculumBuilder
            sections={course.sections || []}
            onSave={handleCurriculumSave}
          />
        </div>
      )}

      {/* Tab 2: S3 Upload & BullMQ Transcoder */}
      {activeTab === 'video_pipeline' && (
        <div className="space-y-6">
          <VideoUploader
            onUploadComplete={(video) => {
              showNotification(`Video transcoded & attached to stream library: ${video.videoKey}`);
            }}
          />
        </div>
      )}

      {/* Tab 3: Course Settings */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSettingsSave} className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 sm:p-8 space-y-6 max-w-3xl">
          <h3 className="font-extrabold text-slate-900 text-lg">Course Information & Pricing</h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Course Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Subtitle
            </label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Course Tuition Price (INR ₹)
            </label>
            <input
              type="number"
              min={0}
              step={100}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-mono font-bold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Thumbnail Cover Image URL
            </label>
            <input
              type="text"
              value={thumbnail}
              onChange={(e) => setThumbnail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500"
            />
            {thumbnail && (
              <SafeImage
                src={thumbnail}
                alt="Preview"
                fallbackType="course"
                className="mt-2 w-48 aspect-video object-cover rounded-xl border border-slate-200"
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Description & Syllabus Overview
            </label>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-sans"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2"
            >
              <Save size={14} />
              <span>Save Course Settings</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
