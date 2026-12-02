import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  allowedRoles,
}) => {
  const { currentUser, isAuthenticated, switchRole } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !currentUser) {
    // Redirect to login page with return state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check role permission
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return (
      <div className="max-w-2xl mx-auto my-20 p-8 bg-white rounded-3xl border border-slate-200 shadow-xl text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <ShieldAlert size={28} />
        </div>

        <h3 className="text-xl font-extrabold text-slate-900">Role Permission Required</h3>

        <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
          This portal requires an active{' '}
          <strong className="text-slate-900 capitalize">
            {allowedRoles.join(' or ')}
          </strong>{' '}
          account. You are currently logged in as{' '}
          <strong className="capitalize text-indigo-600">{currentUser.name} ({currentUser.role})</strong>.
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          {allowedRoles.map((role) => (
            <button
              key={role}
              onClick={() => switchRole(role)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
            >
              <UserCheck size={14} />
              <span>Switch to {role} Persona</span>
            </button>
          ))}

          <Link
            to="/my-learning"
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
          >
            Return to My Learning
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
