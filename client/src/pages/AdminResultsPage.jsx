import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, AlertCircle } from 'lucide-react';
import { adminAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminResultsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminAPI
      .results()
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load student quiz results.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform quiz results..." />;

  const attempts = data?.attempts || [];
  const summary = data?.summary || { totalResults: 0, averagePercentage: 0 };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.4rem' }}>
            <ClipboardCheck size={14} /> Performance Oversight
          </span>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Student Quiz Results & Performance</h1>
          <p className="text-muted text-sm">Inspect every student submission and score across all courses and quizzes.</p>
        </div>
        <div className="badge badge-blue" style={{ fontSize: '0.88rem', padding: '0.5rem 0.95rem' }}>
          {summary.totalResults} Submissions • Platform Avg: {summary.averagePercentage}%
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
          <p className="text-muted">No quiz attempts have been submitted yet.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Quiz</th>
                <th>Course / Subject</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Submitted</th>
                <th>Inspect</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((att) => (
                <tr key={att._id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{att.student?.name}</div>
                    <div className="text-xs text-muted">{att.student?.email}</div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{att.quiz?.title}</td>
                  <td>{att.quiz?.course?.title || att.quiz?.subject}</td>
                  <td>
                    <strong>{att.obtainedMarks}</strong> / {att.totalMarks}
                  </td>
                  <td>
                    <span className={`badge ${att.percentage >= 75 ? 'badge-easy' : att.percentage >= 50 ? 'badge-medium' : 'badge-hard'}`}>
                      {att.percentage}%
                    </span>
                  </td>
                  <td className="text-xs text-muted">{new Date(att.submittedAt).toLocaleString()}</td>
                  <td>
                    <Link to={`/results/${att._id}`} className="btn btn-outline btn-sm">
                      Review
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
