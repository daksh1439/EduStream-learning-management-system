import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Video,
  Lock,
  Mail,
  ArrowRight,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
} from 'lucide-react';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Read return URL from state or search params
  const from = (location.state as any)?.from?.pathname || null;

  const handleRedirect = (role: UserRole) => {
    if (from) {
      navigate(from, { replace: true });
      return;
    }
    // Route by role
    if (role === 'instructor') {
      navigate('/instructor/dashboard', { replace: true });
    } else if (role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else {
      navigate('/my-learning', { replace: true });
    }
  };

  const handleStandardLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const res = login(email, password);
      setLoading(false);
      if (res.success) {
        // Determine role of matched user
        let targetRole: UserRole = 'student';
        if (email.toLowerCase().includes('instructor') || email.toLowerCase().includes('sarah')) {
          targetRole = 'instructor';
        } else if (email.toLowerCase().includes('admin')) {
          targetRole = 'admin';
        }
        handleRedirect(targetRole);
      } else {
        setError(res.error || 'Failed to sign in. Please verify your credentials.');
      }
    }, 400);
  };

  const handleDemoLogin = (demoEmail: string, role: UserRole) => {
    setLoading(true);
    setTimeout(() => {
      login(demoEmail, 'password123', role);
      setLoading(false);
      handleRedirect(role);
    }, 250);
  };

  return (
    <div className="min-h-[calc(100vh-120px)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-slate-50">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Video size={22} className="stroke-[2.5]" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-900">EduStream LMS</span>
        </Link>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Sign in to your account</h2>
        <p className="text-xs text-slate-500">
          Access your courses, interactive curriculum builder, or platform governance dashboard
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl px-4">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-xl rounded-3xl border border-slate-200/80 space-y-8">
          {/* Quick Demo One-Click Sign In Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={13} className="text-amber-500" />
                <span>One-Click Demo Personas (Instant Access)</span>
              </span>
              <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded">
                Click any role to test
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {/* Student */}
              <button
                type="button"
                onClick={() => handleDemoLogin('alex.morgan@example.com', 'student')}
                className="p-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 hover:bg-emerald-100/70 text-left transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 rounded-md bg-emerald-100 text-emerald-700">
                      <GraduationCap size={15} />
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">Student</span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 group-hover:text-emerald-700 transition-colors">
                    Alex Morgan
                  </h4>
                  <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                    Resumable playback, quizzes & certificates
                  </p>
                </div>
                <div className="text-[10px] font-bold text-emerald-700 mt-2 flex items-center gap-0.5">
                  <span>Enter as Student</span>
                  <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>

              {/* Instructor */}
              <button
                type="button"
                onClick={() => handleDemoLogin('sarah.chen@cloudlearn.io', 'instructor')}
                className="p-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-left transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 rounded-md bg-indigo-100 text-indigo-700">
                      <Layers size={15} />
                    </span>
                    <span className="text-[10px] font-bold text-indigo-700 uppercase">Instructor</span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 group-hover:text-indigo-700 transition-colors">
                    Dr. Sarah Chen
                  </h4>
                  <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                    Curriculum builder & BullMQ transcoder
                  </p>
                </div>
                <div className="text-[10px] font-bold text-indigo-700 mt-2 flex items-center gap-0.5">
                  <span>Enter as Instructor</span>
                  <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>

              {/* Admin */}
              <button
                type="button"
                onClick={() => handleDemoLogin('admin@edustream.io', 'admin')}
                className="p-3 rounded-2xl border border-purple-200 bg-purple-50/50 hover:bg-purple-100/70 text-left transition-all group cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="p-1 rounded-md bg-purple-100 text-purple-700">
                      <ShieldCheck size={15} />
                    </span>
                    <span className="text-[10px] font-bold text-purple-700 uppercase">Admin</span>
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 group-hover:text-purple-700 transition-colors">
                    Platform Admin
                  </h4>
                  <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5">
                    Approvals, GMV reports & payouts
                  </p>
                </div>
                <div className="text-[10px] font-bold text-purple-700 mt-2 flex items-center gap-0.5">
                  <span>Enter as Admin</span>
                  <ArrowRight size={10} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-slate-400 font-semibold text-[10px] tracking-wider">
                Or Sign In with Credentials
              </span>
            </div>
          </div>

          {/* Error notice */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          {/* Standard Form */}
          <form onSubmit={handleStandardLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-400 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded accent-indigo-600" />
                <span>Remember this workstation</span>
              </label>
              <button
                type="button"
                onClick={() => alert('For testing, you can use any of the One-Click Demo buttons above!')}
                className="font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold text-sm rounded-xl shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In & Open Dashboard</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="text-center pt-2 border-t border-slate-100 text-xs text-slate-500">
            Don't have an account yet?{' '}
            <Link to="/register" className="font-bold text-indigo-600 hover:text-indigo-800">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
