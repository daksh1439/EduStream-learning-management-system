import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Course } from '../../types';
import { api } from '../../services/api';
import { CourseCard } from '../../components/course/CourseCard';
import { SafeImage } from '../../components/common/SafeImage';
import {
  Search,
  Sparkles,
  ShieldCheck,
  Video,
  Award,
  Users,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [featuredCourse, setFeaturedCourse] = useState<Course | null>(null);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    const list = await api.courses.list();
    setCourses(list);
    if (list.length > 0) {
      setFeaturedCourse(list[0]);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/courses?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate('/courses');
    }
  };

  const categories = [
    'System Design',
    'Web Development',
    'AI & Machine Learning',
    'Cloud & DevOps',
    'Design & UI/UX',
  ];

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-slate-900 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Ambient glow backgrounds */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold backdrop-blur-md">
              <Sparkles size={14} className="text-amber-400 animate-pulse" />
              <span>Signed URL Video Streaming • BullMQ Transcoding • Automated Certificates</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
              Master Modern Engineering with{' '}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-indigo-200 bg-clip-text text-transparent">
                Production-Grade
              </span>{' '}
              Video Courses
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal">
              High-concurrency distributed systems, full-stack React & Node.js architecture, and autonomous AI agents taught by Staff Engineers. Features real-time resumable playback and accredited certificates.
            </p>

            {/* Hero Search Box */}
            <form onSubmit={handleSearchSubmit} className="max-w-xl mx-auto pt-2">
              <div className="relative flex items-center bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl focus-within:border-indigo-400 transition-all">
                <Search size={20} className="text-slate-400 ml-3 shrink-0" />
                <input
                  type="text"
                  placeholder="What do you want to learn? (e.g. Distributed Systems, Kafka, React)"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent border-none text-white text-sm px-3 py-2 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-600 text-white font-bold text-xs rounded-xl transition-all shadow-md shrink-0 flex items-center gap-1.5"
                >
                  <span>Explore</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </form>

            {/* Popular category pills */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs">
              <span className="text-slate-400 font-medium mr-1">Trending:</span>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  to={`/courses?category=${encodeURIComponent(cat)}`}
                  className="px-3 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-all font-medium"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>

          {/* Platform Stat Counters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto mt-16 pt-8 border-t border-slate-800/80 text-center">
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white">14,000+</div>
              <div className="text-xs text-slate-400 font-medium">Active Engineers Enrolled</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white">100% Secure</div>
              <div className="text-xs text-slate-400 font-medium">CloudFront Signed HLS Streams</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white">4.9 / 5.0</div>
              <div className="text-xs text-slate-400 font-medium">Average Student Rating</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl sm:text-3xl font-black text-white">99.4%</div>
              <div className="text-xs text-slate-400 font-medium">Verified Certificate Pass Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Masterclass Spotlight */}
      {featuredCourse && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl relative overflow-hidden flex flex-col lg:flex-row items-center gap-8 border border-indigo-800/50">
            <div className="flex-1 space-y-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  Featured Capstone Course
                </span>
                <span className="text-xs text-slate-300 font-medium">
                  {featuredCourse.level} Level
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black leading-snug">
                {featuredCourse.title}
              </h2>

              <p className="text-sm text-slate-300 leading-relaxed max-w-xl">
                {featuredCourse.subtitle}
              </p>

              <div className="flex items-center gap-4 text-xs text-slate-300 py-1">
                <div className="flex items-center gap-2">
                  <SafeImage
                    src={featuredCourse.instructor.avatar}
                    alt={featuredCourse.instructor.name}
                    fallbackType="avatar"
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-400/30"
                  />
                  <span>By {featuredCourse.instructor.name}</span>
                </div>
                <span>•</span>
                <span>{featuredCourse.sectionsCount} Sections</span>
                <span>•</span>
                <span>{featuredCourse.lessonsCount} Video & Quiz Lessons</span>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to={`/courses/${featuredCourse.slug}`}
                  className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-indigo-500/30 transition-all flex items-center gap-2"
                >
                  <span>Explore Course & Syllabus</span>
                  <ArrowRight size={16} />
                </Link>

                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-white">
                    ₹{featuredCourse.price.toLocaleString()}
                  </span>
                  <span className="text-sm text-slate-400 line-through">
                    ₹{featuredCourse.originalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-96 aspect-video rounded-2xl overflow-hidden shadow-2xl relative group shrink-0 border border-indigo-700/50">
              <SafeImage
                src={featuredCourse.thumbnail}
                alt={featuredCourse.title}
                fallbackType="course"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Link
                  to={`/courses/${featuredCourse.slug}`}
                  className="w-16 h-16 rounded-full bg-white/95 text-indigo-600 flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
                >
                  <Video size={30} className="fill-indigo-600 ml-1" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Courses Catalog Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-wider">
              <TrendingUp size={14} />
              <span>Curated Catalogue</span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 mt-0.5">Top-Rated Engineering Courses</h2>
          </div>

          <Link
            to="/courses"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-bold flex items-center gap-1 group"
          >
            <span>View All Courses</span>
            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.slice(0, 6).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      {/* Architecture & Engineering Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-100 rounded-3xl p-8 sm:p-12 border border-slate-200/80">
          <div className="max-w-2xl mx-auto text-center space-y-3 mb-10">
            <span className="text-indigo-600 font-bold text-xs uppercase tracking-wider">
              Platform Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Built for Scale, Security & Financial Correctness
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Every detail is designed according to enterprise production standards:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-800">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <ShieldCheck size={20} />
              </div>
              <h3 className="font-bold text-base text-slate-900">Signed URL Media Delivery</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Prevents paid video scraping. Video chunks are served via AWS CloudFront signed cookies and short-lived tokens verified against user enrollment records.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Cpu size={20} />
              </div>
              <h3 className="font-bold text-base text-slate-900">BullMQ & FFmpeg Transcoder</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Offloads heavy video encoding to asynchronous background worker queues, outputting multi-resolution 1080p, 720p, and 480p adaptive HLS segments.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Award size={20} />
              </div>
              <h3 className="font-bold text-base text-slate-900">Double-Entry Financials</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Automated 80/20 instructor-to-platform revenue splits with idempotent webhook ingestion, preventing duplicate enrollment grants and ensuring ledger integrity.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
