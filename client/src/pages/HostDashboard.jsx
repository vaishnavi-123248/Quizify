import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  BookOpen,
  Users,
  TrendingUp,
  Edit3,
  Trash2,
  Radio,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { quizAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HostDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await quizAPI.hostAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load host dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleAvailability = async (quiz) => {
    try {
      await quizAPI.toggleAvailability(quiz._id, !quiz.isPublished);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update quiz availability.');
    }
  };

  const handleDelete = async (quizId, title) => {
    if (!window.confirm(`Delete "${title}"? This will also remove student attempts for this quiz.`)) {
      return;
    }
    setDeletingId(quizId);
    try {
      await quizAPI.remove(quizId);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete quiz.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading host workspace..." />;

  const summary = analytics?.summary || { totalQuizzes: 0, publishedQuizzes: 0, totalAttempts: 0, averageScore: 0 };
  const quizzes = analytics?.quizzes || [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.25rem' }}>Host Studio — {user?.name}</h1>
          <p className="text-muted text-sm">Create quizzes, manage question banks, and monitor student participation.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/host/live" className="btn btn-secondary">
            <Radio size={17} /> Host Live Quiz
          </Link>
          <Link to="/host/quizzes/new" className="btn btn-primary">
            <PlusCircle size={17} /> Create New Quiz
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
        <StatCard icon={BookOpen} label="Total Quizzes" value={summary.totalQuizzes} subtitle="Created by you" accent="#6D28D9" />
        <StatCard icon={CheckCircle2} label="Published Quizzes" value={summary.publishedQuizzes} subtitle="Visible to students" accent="#10b981" />
        <StatCard icon={Users} label="Total Submissions" value={summary.totalAttempts} subtitle="Student attempts" accent="#8B5CF6" />
        <StatCard icon={TrendingUp} label="Class Avg Score" value={`${summary.averageScore}%`} subtitle="Across all quizzes" accent="#EA7B52" />
      </div>

      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.2rem' }}>Your Quizzes</h2>
          <Link to="/host/analytics" className="text-sm" style={{ color: 'var(--primary)', fontWeight: 600 }}>
            View Detailed Student Attempts →
          </Link>
        </div>

        {quizzes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
            <p className="text-muted" style={{ marginBottom: '1rem' }}>You haven't created any quizzes yet.</p>
            <Link to="/host/quizzes/new" className="btn btn-primary">
              <PlusCircle size={17} /> Create Your First Quiz
            </Link>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Subject / Category</th>
                  <th>Difficulty</th>
                  <th>Questions</th>
                  <th>Duration</th>
                  <th>Attempts</th>
                  <th>Avg Score</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {quizzes.map((q) => (
                  <tr key={q._id}>
                    <td style={{ fontWeight: 600 }}>{q.title}</td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{q.subject}</div>
                      <div className="text-xs text-muted">{q.category}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${q.difficulty?.toLowerCase()}`}>{q.difficulty}</span>
                    </td>
                    <td>{q.questionCount} ({q.totalMarks} pts)</td>
                    <td>{q.durationMinutes} min</td>
                    <td>{q.attempts}</td>
                    <td>{q.attempts > 0 ? `${q.avgPercentage}%` : '—'}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(q)}
                        className={`badge ${q.isPublished ? 'badge-easy' : 'badge-neutral'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                        title="Click to toggle quiz availability"
                      >
                        {q.isPublished ? 'Available' : 'Hidden (Draft)'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <Link to={`/host/analytics?quizId=${q._id}`} className="btn btn-secondary btn-sm" title="View Quiz Results">
                          Results
                        </Link>
                        <Link to={`/host/quizzes/${q._id}/edit`} className="btn btn-outline btn-sm" title="Edit Quiz">
                          <Edit3 size={14} /> Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={deletingId === q._id}
                          onClick={() => handleDelete(q._id, q.title)}
                          title="Delete Quiz"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
