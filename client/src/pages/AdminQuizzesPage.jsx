import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, AlertCircle } from 'lucide-react';
import { adminAPI, quizAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminQuizzesPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadQuizzes = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.quizzes();
      setQuizzes(res.data.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load quizzes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  const handleToggleAvailability = async (q) => {
    try {
      await quizAPI.toggleAvailability(q._id, !q.isPublished);
      await loadQuizzes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update availability.');
    }
  };

  const handleDelete = async (q) => {
    if (!window.confirm(`Delete quiz "${q.title}"?`)) return;
    try {
      await quizAPI.remove(q._id);
      await loadQuizzes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete quiz.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading all platform quizzes..." />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Create & Manage Quizzes</h1>
          <p className="text-muted text-sm">Oversee every quiz across courses and hosts, toggle availability, or create new assessments.</p>
        </div>
        <Link to="/admin/quizzes/new" className="btn btn-primary">
          <PlusCircle size={17} /> Create New Quiz
        </Link>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Quiz Title</th>
              <th>Course / Subject</th>
              <th>Host</th>
              <th>Difficulty</th>
              <th>Questions</th>
              <th>Attempts</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {quizzes.map((q) => (
              <tr key={q._id}>
                <td style={{ fontWeight: 600 }}>{q.title}</td>
                <td>{q.course?.title || q.subject}</td>
                <td>{q.host?.name || 'Unknown'}</td>
                <td>
                  <span className={`badge badge-${q.difficulty?.toLowerCase()}`}>{q.difficulty}</span>
                </td>
                <td>{q.questions?.length || 0} / 20</td>
                <td>{q.attemptCount || 0}</td>
                <td>
                  <button
                    type="button"
                    onClick={() => handleToggleAvailability(q)}
                    className={`badge ${q.isPublished ? 'badge-easy' : 'badge-neutral'}`}
                    style={{ border: 'none', cursor: 'pointer' }}
                    title="Click to toggle quiz availability"
                  >
                    {q.isPublished ? 'Available' : 'Hidden'}
                  </button>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <Link to={`/admin/quizzes/${q._id}/edit`} className="btn btn-outline btn-sm">
                      <Edit3 size={14} /> Edit
                    </Link>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(q)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
