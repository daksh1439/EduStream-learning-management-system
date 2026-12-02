import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminRevenueReport, Course, InstructorPayout } from '../../types';
import { api } from '../../services/api';
import {
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Users,
  BookOpen,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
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

export const AdminDashboard: React.FC = () => {
  const [report, setReport] = useState<AdminRevenueReport | null>(null);
  const [pendingCourses, setPendingCourses] = useState<Course[]>([]);
  const [pendingPayouts, setPendingPayouts] = useState<InstructorPayout[]>([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    const r = await api.admin.getRevenueReport();
    setReport(r);

    const allCourses = await api.courses.list({ status: undefined });
    setPendingCourses(allCourses.filter((c) => c.status === 'under_review'));

    const payouts = await api.admin.listPayouts();
    setPendingPayouts(payouts.filter((p) => p.status === 'pending'));
  };

  const handleApprovePayout = async (id: string) => {
    await api.admin.processPayout(id);
    loadAdminData();
  };

  if (!report) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-slate-500 font-medium">Aggregating platform financial telemetry...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200">
              Platform Command Center
            </span>
            <span className="text-xs text-slate-500 font-medium">Executive & Governance Console</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1">
            EduStream Platform Health
          </h1>
          <p className="text-sm text-slate-500">
            Real-time financial reconciliation, course catalog governance, and instructor disbursements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/approvals"
            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs rounded-xl shadow-md shadow-purple-500/20 transition-all flex items-center gap-1.5"
          >
            <ShieldCheck size={15} />
            <span>Review Queue ({pendingCourses.length})</span>
          </Link>
          <Link
            to="/admin/financials"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
          >
            <DollarSign size={15} />
            <span>Audit Ledger</span>
          </Link>
        </div>
      </div>

      {/* Action Alerts (Pending approvals / Payouts) */}
      {(pendingCourses.length > 0 || pendingPayouts.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingCourses.length > 0 && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-xs">
                    {pendingCourses.length} Course Awaiting Verification
                  </h4>
                  <p className="text-[11px] text-amber-800">
                    "{pendingCourses[0].title}" submitted by {pendingCourses[0].instructor.name}
                  </p>
                </div>
              </div>
              <Link
                to="/admin/approvals"
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shrink-0 transition-colors"
              >
                Inspect
              </Link>
            </div>
          )}

          {pendingPayouts.length > 0 && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950 flex items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
                  <DollarSign size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-xs">
                    {pendingPayouts.length} Instructor Payout Pending
                  </h4>
                  <p className="text-[11px] text-indigo-800">
                    ₹{pendingPayouts[0].amount.toLocaleString()} requested by{' '}
                    {pendingPayouts[0].instructorName}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleApprovePayout(pendingPayouts[0].id)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shrink-0 transition-colors"
              >
                Approve Transfer
              </button>
            </div>
          )}
        </div>
      )}

      {/* Platform Financial KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Gross Platform Volume (GMV)</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{report.totalGrossRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp size={12} />
            <span>+24.8% Year-over-Year</span>
          </p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-purple-200 bg-purple-50/20 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Platform Fee Retained (20%)</span>
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-700">
            ₹{report.platformFeeRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-purple-600 font-semibold">Net platform operating profit</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Instructor Disbursed (80%)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{report.totalInstructorPayouts.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500">Across {report.totalInstructors} instructors</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Registered Learner Base</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Users size={18} />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {report.totalStudents.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500">
            {report.totalEnrollments.toLocaleString()} total enrollments
          </p>
        </div>
      </div>

      {/* Recharts Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Gross Volume vs Platform Fee</h3>
              <p className="text-xs text-slate-500">Comparison of total course volume and platform margin</p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg">
              Financial Breakdown
            </span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={report.monthlyTrends}>
                <defs>
                  <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#9333ea" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#9333ea" stopOpacity={0.0} />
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
                  formatter={(value: any, name: any) => [
                    `₹${Number(value).toLocaleString()}`,
                    name === 'gross' ? 'Gross GMV' : '20% Platform Fee',
                  ]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="gross"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#colorGross)"
                />
                <Area
                  type="monotone"
                  dataKey="platformFee"
                  stroke="#9333ea"
                  strokeWidth={3}
                  fill="url(#colorNet)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-extrabold text-slate-900 text-base">Monthly Enrollment Velocity</h3>
            <p className="text-xs text-slate-500">Student purchases across all courses</p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={report.monthlyTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  formatter={(value: any) => [value, 'Enrollments']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="enrollments" fill="#9333ea" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
