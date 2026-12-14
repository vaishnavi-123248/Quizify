import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import CoursesPage from './pages/CoursesPage';
import CourseDetailPage from './pages/CourseDetailPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import QuizLibraryPage from './pages/QuizLibraryPage';
import QuizDetailsPage from './pages/QuizDetailsPage';
import QuizAttemptPage from './pages/QuizAttemptPage';
import ResultsPage from './pages/ResultsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import LiveJoinPage from './pages/LiveJoinPage';

import StudentDashboard from './pages/StudentDashboard';
import StudentProfilePage from './pages/StudentProfilePage';
import HostDashboard from './pages/HostDashboard';
import HostQuizFormPage from './pages/HostQuizFormPage';
import HostAnalyticsPage from './pages/HostAnalyticsPage';
import HostLiveQuizPage from './pages/HostLiveQuizPage';
import AdminDashboard from './pages/AdminDashboard';
import AdminCoursesPage from './pages/AdminCoursesPage';
import AdminUsersPage from './pages/AdminUsersPage';
import AdminQuizzesPage from './pages/AdminQuizzesPage';
import AdminResultsPage from './pages/AdminResultsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/quizzes" element={<QuizLibraryPage />} />
            <Route path="/quizzes/:id" element={<QuizDetailsPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/live" element={<LiveJoinPage />} />
          </Route>

          {/* Authenticated Quiz Attempt & Results */}
          <Route
            path="/quizzes/:id/attempt"
            element={
              <ProtectedRoute>
                <QuizAttemptPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:attemptId"
            element={
              <ProtectedRoute>
                <PublicLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ResultsPage />} />
          </Route>

          {/* Dedicated Student Dashboard Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<StudentProfilePage />} />
          </Route>

          {/* Host Dashboard Routes (Students blocked) */}
          <Route
            path="/host"
            element={
              <ProtectedRoute allowedRoles={['host', 'admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<HostDashboard />} />
            <Route path="quizzes/new" element={<HostQuizFormPage />} />
            <Route path="quizzes/:id/edit" element={<HostQuizFormPage />} />
            <Route path="analytics" element={<HostAnalyticsPage />} />
            <Route path="live" element={<HostLiveQuizPage />} />
          </Route>

          {/* Admin Dashboard Routes (Students & Hosts blocked) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="quizzes" element={<AdminQuizzesPage />} />
            <Route path="quizzes/new" element={<HostQuizFormPage />} />
            <Route path="quizzes/:id/edit" element={<HostQuizFormPage />} />
            <Route path="results" element={<AdminResultsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
