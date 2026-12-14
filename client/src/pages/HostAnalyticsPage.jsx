import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BarChart3, AlertCircle } from 'lucide-react';
import { quizAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HostAnalyticsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [quizFilter, setQuizFilter] = useState(searchParams.get('quizId') || '');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    quizAPI
      .hostAnalytics()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load student performance.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading student participation analytics..." />;

  const quizzes = data?.quizzes || [];
  const allAttempts = data?.recentAttempts || [];
  const attempts = quizFilter
    ? allAttempts.filter((att) => att.quiz?._id === quizFilter)
    : allAttempts;

  const handleQuizFilterChange = (val) => {
    setQuizFilter(val);
    if (val) setSearchParams({ quizId: val });
    else setSearchParams({});
  };

  return (
    <div className="animate-enter">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>
            <BarChart3 size={14} /> Analytics
          </span>
          <h1 style={{ fontSize: '1.65rem' }}>Student Participation & Quiz Results</h1>
          <p className="text-muted text-sm">Submissions and performance across quizzes you host.</p>
        </div>

        <div style={{ minWidth: '250px' }}>
          <label className="form-label" htmlFor="host-quiz-filter">Filter by Quiz</label>
          <select
            id="host-quiz-filter"
            className="select"
            value={quizFilter}
            onChange={(e) => handleQuizFilterChange(e.target.value)}
          >
            <option value="">All My Quizzes</option>
            {quizzes.map((q) => (
              <option key={q._id} value={q._id}>{q.title}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {attempts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <p className="text-muted">No student attempts found for this selection.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((att) => (
                <tr key={att._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{att.student?.name || 'Student'}</div>
                    <div className="text-xs text-muted">{att.student?.email}</div>
                  </td>
                  <td>{att.quiz?.title || 'Quiz'}</td>
                  <td>
                    <strong>{att.obtainedMarks}</strong> / {att.totalMarks}
                  </td>
                  <td>
                    <span className={`badge ${att.percentage >= 75 ? 'badge-easy' : att.percentage >= 50 ? 'badge-medium' : 'badge-hard'}`}>
                      {att.percentage}%
                    </span>
                  </td>
                  <td className="text-sm text-muted">
                    {new Date(att.submittedAt).toLocaleString()}
                  </td>
                  <td>
                    <Link to={`/results/${att._id}`} className="btn btn-outline btn-sm">
                      Inspect
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
