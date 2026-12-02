import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Sparkles, UserCheck, ShieldCheck, GraduationCap, RotateCcw, LogIn, LogOut } from 'lucide-react';
import { UserRole } from '../../types';
import { Link, useNavigate } from 'react-router-dom';

export const RoleSwitcherBanner: React.FC = () => {
  const { currentUser, switchRole, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleResetData = () => {
    if (window.confirm('Reset all course enrollments, notes, and revenue back to demo initial state?')) {
      api.system.resetDemoData();
    }
  };

  const handleQuickDemoSwitch = (r: UserRole) => {
    switchRole(r);
    if (r === 'instructor') {
      navigate('/instructor/dashboard');
    } else if (r === 'admin') {
      navigate('/admin/dashboard');
    } else {
      navigate('/my-learning');
    }
  };

  const roles: { role: UserRole; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      role: 'student',
      label: 'Student',
      icon: <GraduationCap size={14} />,
      desc: 'Browse, learn, take quizzes, view certificates',
    },
    {
      role: 'instructor',
      label: 'Instructor',
      icon: <UserCheck size={14} />,
      desc: 'Curriculum builder, video upload, earnings',
    },
    {
      role: 'admin',
      label: 'Admin',
      icon: <ShieldCheck size={14} />,
      desc: 'Approvals, platform revenue & payouts',
    },
  ];

  return (
    <aside aria-label="Demo role switcher" className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-indigo-900/50 py-2 px-4 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Persona Info or Guest indicator */}
        <div className="flex items-center gap-2">
          {isAuthenticated && currentUser ? (
            <>
              <span className="flex items-center gap-1.5 font-semibold text-indigo-300 bg-indigo-900/50 px-2.5 py-0.5 rounded-md border border-indigo-700/50">
                <Sparkles size={12} className="text-amber-400 animate-pulse" />
                Active Persona: <span className="capitalize text-white font-bold">{currentUser.role}</span>
              </span>
              <span className="text-slate-300 hidden md:inline">
                ({currentUser.name})
              </span>
            </>
          ) : (
            <span className="flex items-center gap-1.5 font-semibold text-amber-300 bg-amber-950/60 px-2.5 py-0.5 rounded-md border border-amber-700/50">
              <span>Guest Mode (Not Signed In)</span>
            </span>
          )}
        </div>

        {/* Center: Switch Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700">
          <span className="text-slate-400 px-2 font-medium hidden sm:inline text-[11px]">
            {isAuthenticated ? 'Switch Dashboard:' : 'Instant 1-Click Login:'}
          </span>
          {roles.map((r) => {
            const isActive = currentUser?.role === r.role;
            return (
              <button
                key={r.role}
                onClick={() => handleQuickDemoSwitch(r.role)}
                title={r.desc}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium text-[11px] transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs font-bold'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                {r.icon}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Reset Data / Auth link */}
        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="flex items-center gap-1 text-slate-400 hover:text-rose-300 transition-colors py-0.5 px-2 rounded hover:bg-slate-800/50 cursor-pointer"
              title="Sign out of current account"
            >
              <LogOut size={12} />
              <span className="hidden sm:inline">Log Out</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 text-indigo-300 hover:text-white transition-colors py-0.5 px-2 rounded hover:bg-slate-800/50 font-semibold"
            >
              <LogIn size={12} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            onClick={handleResetData}
            className="flex items-center gap-1 text-slate-400 hover:text-rose-300 transition-colors py-0.5 px-2 rounded hover:bg-slate-800/50 cursor-pointer border-l border-slate-700 pl-2"
            title="Reset local storage data to initial seed state"
          >
            <RotateCcw size={11} />
            <span className="hidden md:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
