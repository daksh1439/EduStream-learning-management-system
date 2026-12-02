import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Course, OrderTransaction } from '../../types';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { SafeImage } from '../../components/common/SafeImage';
import {
  DollarSign,
  Users,
  BookOpen,
  Star,
  Plus,
  ArrowRight,
  TrendingUp,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

export const InstructorDashboard: React.FC = () => {
  const { currentUser, currentOrGuestUser } = useAuth();
  const user = currentUser || currentOrGuestUser;
  const [courses, setCourses] = useState<Course[]>([]);
  const [transactions, setTransactions] = useState<OrderTransaction[]>([]);

  useEffect(() => {
    loadInstructorData();
  }, [user.id]);

  const loadInstructorData = async () => {
    const allCourses = await api.courses.list({ status: undefined });
    // Filter instructor courses
    setCourses(allCourses);

    const txs = await api.admin.listTransactions();
    setTransactions(txs);
  };

  // Mock monthly revenue data for Instructor
  const revenueChartData = [
    { month: 'Sep', earnings: 46400, students: 165 },
    { month: 'Oct', earnings: 57600, students: 205 },
    { month: 'Nov', earnings: 71200, students: 254 },
    { month: 'Dec', earnings: 78400, students: 281 },
    { month: 'Jan', earnings: 67200, students: 241 },
    { month: 'Feb', earnings: 86400, students: 295 },
  ];

  const totalStudents = courses.reduce((acc, c) => acc + c.enrollCount, 0);
  const totalCourses = courses.length;
  const avgRating = 4.88;
  const estimatedLifetimeEarnings = 407200; // 80% instructor split

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200">
              Instructor Studio
            </span>
            <span className="text-xs text-slate-500 font-medium">Authoring & Financial Hub</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-slate-500">
            Manage your courses, inspect student enrollment velocity, and track your 80% revenue split.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/instructor/courses"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/20 transition-all flex items-center gap-1.5"
          >
            <Plus size={15} />
            <span>Create New Course</span>
          </Link>
          <Link
            to="/instructor/earnings"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <DollarSign size={15} />
            <span>Payouts & Balance</span>
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Net Earnings (80% Cut)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{estimatedLifetimeEarnings.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp size={12} />
            <span>+18.4% this month</span>
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Enrolled Learners</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{totalStudents.toLocaleString()}</div>
          <p className="text-[11px] text-slate-500">Across {totalCourses} active courses</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Average Instructor Rating</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
              <Star size={18} className="fill-amber-400" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{avgRating} / 5.0</div>
          <p className="text-[11px] text-slate-500">Based on 4,140 verified student reviews</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active Curriculum Modules</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Layers size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">18 Modules</div>
          <p className="text-[11px] text-slate-500">Video lessons, quizzes & assignments</p>
        </div>
      </div>

      {/* Recharts Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Earnings Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Monthly Earnings Trajectory</h3>
              <p className="text-xs text-slate-500">Instructor net revenue after 20% platform commission</p>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg">
              Last 6 Months
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueChartData}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, 'Net Earnings']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="earnings"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorEarnings)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Students Bar Chart (1 col) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-extrabold text-slate-900 text-base">Enrollment Growth</h3>
            <p className="text-xs text-slate-500">New students joining per month</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(value: any) => [value, 'New Students']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="students" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Courses List Section */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-lg">My Authored Courses</h3>
            <p className="text-xs text-slate-500">Manage curriculum, videos, and approval status</p>
          </div>
          <Link
            to="/instructor/courses"
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {courses.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <SafeImage
                  src={course.thumbnail}
                  alt={course.title}
                  fallbackType="course"
                  className="w-16 h-12 object-cover rounded-xl shrink-0"
                />
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{course.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                    <span className="capitalize px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                      {course.status.replace('_', ' ')}
                    </span>
                    <span>•</span>
                    <span>{course.enrollCount.toLocaleString()} students</span>
                    <span>•</span>
                    <span className="font-semibold text-slate-800">
                      ₹{course.price.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link
                  to={`/instructor/courses/edit/${course.id}`}
                  className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-colors"
                >
                  Edit Curriculum (@dnd-kit)
                </Link>
                <Link
                  to={`/courses/${course.slug}`}
                  className="px-3 py-1.5 text-slate-600 hover:text-slate-900 text-xs font-semibold"
                >
                  Preview Page
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
