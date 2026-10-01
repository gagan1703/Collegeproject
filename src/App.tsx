import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

// Auth Pages (public)
import { LoginPage } from './pages/LoginPage';
import { RegisterInstitutePage } from './pages/RegisterInstitutePage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { DepartmentsPage } from './pages/admin/DepartmentsPage';
import { CoursesPage } from './pages/admin/CoursesPage';
import { SemestersPage } from './pages/admin/SemestersPage';
import { SectionsPage } from './pages/admin/SectionsPage';
import { StudentsPage } from './pages/admin/StudentsPage';
import { TeachersPage } from './pages/admin/TeachersPage';
import { SubjectsPage } from './pages/admin/SubjectsPage';
import { SubjectAssignmentsPage } from './pages/admin/SubjectAssignmentsPage';
import { TimetablePage } from './pages/admin/TimetablePage';
import { AttendanceMonitoringPage } from './pages/admin/AttendanceMonitoringPage';
import { AttendanceHistoryPage } from './pages/admin/AttendanceHistoryPage';
import { AttendanceAnalyticsPage } from './pages/admin/AttendanceAnalyticsPage';
import { ReportsPage } from './pages/admin/ReportsPage';
import { SettingsPage } from './pages/admin/SettingsPage';

// Teacher Pages
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { TodayClassesPage } from './pages/teacher/TodayClassesPage';
import { TakeAttendancePage } from './pages/teacher/TakeAttendancePage';
import { TeacherHistoryPage } from './pages/teacher/TeacherHistoryPage';
import { MySubjectsPage } from './pages/teacher/MySubjectsPage';
import { MySectionsPage } from './pages/teacher/MySectionsPage';

// NotFound
import { NotFoundPage } from './pages/NotFoundPage';

const RootRedirect: React.FC = () => {
  const { isAuthenticated, role, isLoading } = useAuth();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={role === 'admin' ? '/admin/dashboard' : '/teacher/dashboard'} replace />;
};

export const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public auth routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterInstitutePage />} />

            {/* Protected app routes under AppLayout */}
            <Route path="/" element={<AppLayout />}>
              {/* Root automatic role redirect */}
              <Route index element={<RootRedirect />} />

              {/* Admin Protected Routes */}
              <Route
                path="admin/dashboard"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/departments"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <DepartmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/courses"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <CoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/semesters"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <SemestersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/sections"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <SectionsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/students"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <StudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/teachers"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <TeachersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/subjects"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <SubjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/subject-assignments"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <SubjectAssignmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/timetable"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <TimetablePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/attendance-monitoring"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AttendanceMonitoringPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/attendance-history"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AttendanceHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/attendance-analytics"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AttendanceAnalyticsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/reports"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="admin/settings"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />

              {/* Teacher Protected Routes */}
              <Route
                path="teacher/dashboard"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TeacherDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/today-classes"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TodayClassesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/take-attendance"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TakeAttendancePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/history"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <TeacherHistoryPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/my-subjects"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <MySubjectsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="teacher/my-sections"
                element={
                  <ProtectedRoute allowedRole="teacher">
                    <MySectionsPage />
                  </ProtectedRoute>
                }
              />

              {/* Fallback 404 Route */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
