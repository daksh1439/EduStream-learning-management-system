import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { RoleSwitcherBanner } from './components/layout/RoleSwitcherBanner';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ProtectedRoute } from './components/auth/ProtectedRoute';

// Public & Student Pages
import { HomePage } from './pages/student/HomePage';
import { BrowseCoursesPage } from './pages/student/BrowseCoursesPage';
import { CourseDetailPage } from './pages/student/CourseDetailPage';
import { LearningPlayerPage } from './pages/student/LearningPlayerPage';
import { MyLearningPage } from './pages/student/MyLearningPage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Instructor Pages
import { InstructorDashboard } from './pages/instructor/InstructorDashboard';
import { ManageCoursesPage } from './pages/instructor/ManageCoursesPage';
import { EditCoursePage } from './pages/instructor/EditCoursePage';
import { EarningsPage } from './pages/instructor/EarningsPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { CourseApprovalsPage } from './pages/admin/CourseApprovalsPage';
import { FinancialReportsPage } from './pages/admin/FinancialReportsPage';
import { UserManagementPage } from './pages/admin/UserManagementPage';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const isLearningPlayer = location.pathname.startsWith('/learn/');
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-indigo-500 selection:text-white">
      {/* Top Demo Role Switcher Banner */}
      <RoleSwitcherBanner />

      {/* Main Navbar (hidden inside dedicated learning player mode) */}
      {!isLearningPlayer && <Navbar />}

      {/* Main Content Area */}
      <main className="flex-1">{children}</main>

      {/* Footer (hidden inside dedicated learning player mode or auth pages) */}
      {!isLearningPlayer && !isAuthPage && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/courses" element={<BrowseCoursesPage />} />
            <Route path="/courses/:slug" element={<CourseDetailPage />} />

            {/* Authentication Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Student Protected Routes */}
            <Route
              path="/my-learning"
              element={
                <ProtectedRoute allowedRoles={['student', 'instructor', 'admin']}>
                  <MyLearningPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/learn/:courseId"
              element={
                <ProtectedRoute allowedRoles={['student', 'instructor', 'admin']}>
                  <LearningPlayerPage />
                </ProtectedRoute>
              }
            />

            {/* Instructor Protected Routes */}
            <Route
              path="/instructor/dashboard"
              element={
                <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                  <InstructorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/courses"
              element={
                <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                  <ManageCoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/courses/edit/:courseId"
              element={
                <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                  <EditCoursePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/instructor/earnings"
              element={
                <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                  <EarningsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/approvals"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <CourseApprovalsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/financials"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <FinancialReportsPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
