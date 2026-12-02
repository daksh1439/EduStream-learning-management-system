import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SafeImage } from '../common/SafeImage';
import {
  BookOpen,
  Search,
  GraduationCap,
  LayoutDashboard,
  ShieldCheck,
  Video,
  DollarSign,
  ChevronDown,
  Layers,
  LogOut,
  LogIn,
  UserPlus,
  Users,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, logout, switchRole, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/courses?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/courses');
    }
  };

  const handleSignOut = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate('/login');
  };

  const roleBadgeStyles = {
    student: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    instructor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    admin: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Video size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <div className="font-extrabold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
              <span>EduStream</span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                PRO LMS
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-medium -mt-1 hidden sm:block">
              Secure Streaming & Course Platform
            </div>
          </div>
        </Link>

        {/* Global Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-md hidden md:block">
          <div className="relative">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses, system design, react, AI agents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 hover:bg-slate-100 focus:bg-white border border-transparent focus:border-indigo-500 rounded-xl outline-none transition-all placeholder:text-slate-400"
            />
          </div>
        </form>

        {/* Navigation Links */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {/* Public links */}
          <Link
            to="/courses"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === '/courses'
                ? 'text-indigo-600 bg-indigo-50 font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Browse Catalog
          </Link>

          {/* If Authenticated, show role-specific dashboard tabs */}
          {isAuthenticated && currentUser && (
            <>
              {currentUser.role === 'student' && (
                <Link
                  to="/my-learning"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    location.pathname === '/my-learning'
                      ? 'text-indigo-600 bg-indigo-50 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen size={16} />
                  <span>My Learning</span>
                </Link>
              )}

              {currentUser.role === 'instructor' && (
                <>
                  <Link
                    to="/instructor/dashboard"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/instructor/dashboard'
                        ? 'text-indigo-600 bg-indigo-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <LayoutDashboard size={16} />
                    <span>Studio</span>
                  </Link>
                  <Link
                    to="/instructor/courses"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname.startsWith('/instructor/courses')
                        ? 'text-indigo-600 bg-indigo-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    My Courses
                  </Link>
                  <Link
                    to="/instructor/earnings"
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/instructor/earnings'
                        ? 'text-indigo-600 bg-indigo-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <DollarSign size={16} />
                    <span>Earnings</span>
                  </Link>
                </>
              )}

              {currentUser.role === 'admin' && (
                <>
                  <Link
                    to="/admin/dashboard"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/admin/dashboard'
                        ? 'text-purple-700 bg-purple-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <ShieldCheck size={16} />
                    <span>Command Center</span>
                  </Link>
                  <Link
                    to="/admin/approvals"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/admin/approvals'
                        ? 'text-purple-700 bg-purple-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    Approvals
                  </Link>
                  <Link
                    to="/admin/users"
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/admin/users'
                        ? 'text-purple-700 bg-purple-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Users size={15} />
                    <span>Users</span>
                  </Link>
                  <Link
                    to="/admin/financials"
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      location.pathname === '/admin/financials'
                        ? 'text-purple-700 bg-purple-50 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    Ledger
                  </Link>
                </>
              )}

              {/* User Profile Dropdown */}
              <div className="relative ml-2">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-100 transition-colors border border-slate-200 cursor-pointer"
                >
                  <SafeImage
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    fallbackType="avatar"
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/20"
                  />
                  <ChevronDown size={14} className="text-slate-500 mr-1" />
                </button>

                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={() => setProfileDropdownOpen(false)}
                  >
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="font-bold text-slate-900 text-sm">{currentUser.name}</p>
                      <p className="text-xs text-slate-500 truncate">{currentUser.email}</p>
                      <span
                        className={`inline-block mt-2 text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${roleBadgeStyles[currentUser.role]}`}
                      >
                        Role: {currentUser.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <div className="px-4 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Switch Persona
                      </div>
                      <button
                        onClick={() => switchRole('student')}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <GraduationCap size={15} className="text-emerald-600" />
                        <span>Student (Alex Morgan)</span>
                      </button>
                      <button
                        onClick={() => switchRole('instructor')}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <Layers size={15} className="text-indigo-600" />
                        <span>Instructor (Dr. Sarah Chen)</span>
                      </button>
                      <button
                        onClick={() => switchRole('admin')}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <ShieldCheck size={15} className="text-purple-600" />
                        <span>Admin (Platform Admin)</span>
                      </button>
                    </div>

                    <div className="border-t border-slate-100 pt-1">
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-2"
                      >
                        <LogOut size={14} />
                        <span>Log Out / Exit Session</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* If NOT Authenticated, show Login & Register buttons */}
          {!isAuthenticated && (
            <div className="flex items-center gap-2 ml-2">
              <Link
                to="/login"
                className="flex items-center gap-1.5 px-3.5 py-2 text-slate-700 hover:text-indigo-600 text-xs font-bold rounded-xl hover:bg-slate-100 transition-colors"
              >
                <LogIn size={15} />
                <span>Sign In</span>
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors"
              >
                <UserPlus size={15} />
                <span>Get Started</span>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
