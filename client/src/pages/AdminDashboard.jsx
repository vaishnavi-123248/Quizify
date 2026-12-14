import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Presentation,
  BookOpen,
  Activity,
  AlertCircle,
  Users,
} from 'lucide-react';
import { adminAPI } from '../services/api';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI
      .stats()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load admin statistics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform telemetry..." />;

  const stats = data?.stats || {};
  const activities = data?.recentActivities || [];
  const attempts = data?.recentAttempts || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.25rem' }}>Administrator Console</h1>
          <p className="text-muted text-sm">Platform-wide metrics, user oversight, and live activity monitoring.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link to="/admin/courses" className="btn btn-primary">
            <BookOpen size={16} /> Manage Courses
          </Link>
          <Link to="/admin/quizzes/new" className="btn btn-secondary">
            + Create Quiz
          </Link>
          <Link to="/admin/users" className="btn btn-outline">
            <Users size={16} /> Students & Hosts
          </Link>
          <Link to="/admin/results" className="btn btn-outline">
            Quiz Results
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard icon={GraduationCap} label="Registered Students" value={stats.totalStudents ?? 0} subtitle="Active learner accounts" accent="#6D28D9" />
        <StatCard icon={Presentation} label="Host Accounts" value={stats.totalHosts ?? 0} subtitle="Educators & quiz creators" accent="#8B5CF6" />
        <StatCard icon={BookOpen} label="Courses & Quizzes" value={`${stats.totalCourses ?? 0} / ${stats.totalQuizzes ?? 0}`} subtitle={`${stats.publishedQuizzes ?? 0} quizzes published`} accent="#10b981" />
        <StatCard icon={Activity} label="Quiz Attempts" value={stats.totalAttempts ?? 0} subtitle={`${stats.totalLiveSessions ?? 0} live sessions`} accent="#EA7B52" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Platform Activity Feed</h2>
          {activities.length === 0 ? (
            <p className="text-sm text-muted">No platform activity logged yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {activities.map((act) => (
                <div
                  key={act._id}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'rgba(33, 23, 46, 0.52)',
                    border: '1px solid var(--border)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.2rem' }}>
                    <span className="badge badge-blue">{act.action}</span>
                    <span className="text-xs text-muted">{new Date(act.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="text-sm">{act.details}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Latest Quiz Submissions</h2>
          {attempts.length === 0 ? (
            <p className="text-sm text-muted">No quiz submissions yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {attempts.map((att) => (
                <div
                  key={att._id}
                  style={{
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'rgba(33, 23, 46, 0.52)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {att.student?.name} — {att.quiz?.title}
                    </div>
                    <div className="text-xs text-muted">
                      {new Date(att.submittedAt).toLocaleString()}
                    </div>
                  </div>
                  <span className="badge badge-purple">{att.percentage}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
