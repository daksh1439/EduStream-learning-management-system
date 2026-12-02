import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Course } from '../../types';
import { api } from '../../services/api';
import { CourseCard } from '../../components/course/CourseCard';
import { Search, Filter, SlidersHorizontal, BookOpen, X } from 'lucide-react';

export const BrowseCoursesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [category, setCategory] = useState(initialCategory);
  const [level, setLevel] = useState('All');
  const [price, setPrice] = useState<'all' | 'free' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'price-asc' | 'price-desc'>('popular');

  const categories = [
    'All',
    'System Design',
    'Web Development',
    'AI & Machine Learning',
    'Cloud & DevOps',
    'Design & UI/UX',
  ];

  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  useEffect(() => {
    loadCourses();
  }, [category, level, price, searchQuery]);

  const loadCourses = async () => {
    setLoading(true);
    const data = await api.courses.list({
      category: category === 'All' ? undefined : category,
      level: level === 'All' ? undefined : level,
      price,
      search: searchQuery || undefined,
    });
    setCourses(data);
    setLoading(false);
  };

  // Sorting
  const sortedCourses = [...courses].sort((a, b) => {
    if (sortBy === 'rating') return b.avgRating - a.avgRating;
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    return b.enrollCount - a.enrollCount; // Default: popular
  });

  const clearAllFilters = () => {
    setCategory('All');
    setLevel('All');
    setPrice('all');
    setSearchQuery('');
    setSearchParams({});
  };

  const hasActiveFilters = category !== 'All' || level !== 'All' || price !== 'all' || searchQuery !== '';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Course Catalogue</h1>
        <p className="text-sm text-slate-500 mt-1">
          Explore production-grade courses with interactive curricula, quizzes, and accredited certificates.
        </p>
      </div>

      {/* Main Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title, topics, or instructor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Sort selector */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-end text-xs">
          <span className="text-slate-500 font-medium">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800 outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              category === cat
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200/80'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Content Layout: Filters Sidebar + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Filters Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                <SlidersHorizontal size={16} className="text-indigo-600" />
                <span>Filters</span>
              </span>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Skill Level */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Experience Level
              </label>
              <div className="space-y-1.5">
                {levels.map((lvl) => (
                  <label
                    key={lvl}
                    className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="level"
                      checked={level === lvl}
                      onChange={() => setLevel(lvl)}
                      className="accent-indigo-600"
                    />
                    <span>{lvl === 'All' ? 'All Experience Levels' : `${lvl} Level`}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Tuition & Price
              </label>
              <div className="space-y-1.5">
                {[
                  { id: 'all', label: 'All Courses' },
                  { id: 'free', label: 'Free Previews Only' },
                  { id: 'paid', label: 'Paid Masterclasses' },
                ].map((p) => (
                  <label
                    key={p.id}
                    className="flex items-center gap-2 text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="price"
                      checked={price === p.id}
                      onChange={() => setPrice(p.id as any)}
                      className="accent-indigo-600"
                    />
                    <span>{p.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-900 font-bold">{sortedCourses.length}</strong>{' '}
              courses
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 bg-slate-100 rounded-2xl animate-pulse border border-slate-200"
                />
              ))}
            </div>
          ) : sortedCourses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/90 p-8 space-y-3">
              <BookOpen size={40} className="text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">No matching courses found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try loosening your category or price filters to see more engineering courses.
              </p>
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
