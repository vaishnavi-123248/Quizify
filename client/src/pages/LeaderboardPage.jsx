import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Trophy, Medal, AlertCircle } from 'lucide-react';
import { leaderboardAPI, quizAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const medalColor = (rank) => {
  if (rank === 1) return '#eab308';
  if (rank === 2) return '#94a3b8';
  if (rank === 3) return '#d97706';
  return '#64748b';
};

export default function LeaderboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuizId = searchParams.get('quizId') || '';

  const [selectedQuizId, setSelectedQuizId] = useState(initialQuizId);
  const [quizzes, setQuizzes] = useState([]);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    quizAPI
      .list()
      .then((res) => setQuizzes(res.data.quizzes || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const loadLeaderboard = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await leaderboardAPI.get(selectedQuizId ? { quizId: selectedQuizId } : {});
        if (!active) return;
        setEntries(res.data.leaderboard || []);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load leaderboard.');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadLeaderboard();
    return () => {
      active = false;
    };
  }, [selectedQuizId]);

  const handleQuizChange = (val) => {
    setSelectedQuizId(val);
    if (val) {
      setSearchParams({ quizId: val });
    } else {
      setSearchParams({});
    }
  };

  const topThree = entries.slice(0, 3);

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.6rem' }}>
            <Trophy size={14} /> Rankings
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)', marginBottom: '0.35rem' }}>
            Student Leaderboard
          </h1>
          <p className="text-muted">
            Top performers ranked by total marks obtained and average accuracy.
          </p>
        </div>

        <div style={{ minWidth: '260px' }}>
          <label className="form-label" htmlFor="lb-quiz-filter">Filter by Quiz</label>
          <select
            id="lb-quiz-filter"
            className="select"
            value={selectedQuizId}
            onChange={(e) => handleQuizChange(e.target.value)}
          >
            <option value="">Global Leaderboard (All Quizzes)</option>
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

      {loading ? (
        <LoadingSpinner label="Loading rankings..." />
      ) : entries.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Trophy size={40} color="var(--muted)" style={{ marginBottom: '0.75rem' }} />
          <h3>No quiz attempts recorded yet</h3>
          <p className="text-muted text-sm" style={{ marginTop: '0.35rem' }}>
            Complete a quiz to claim the #1 spot on the leaderboard!
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Performers Highlight */}
          <div className="grid-3" style={{ marginBottom: '2rem' }}>
            {topThree.map((entry) => (
              <div
                key={entry.studentId}
                className="card"
                style={{
                  borderColor: entry.rank === 1 ? 'rgba(255, 191, 163, 0.55)' : 'var(--border)',
                  background:
                    entry.rank === 1
                      ? 'linear-gradient(180deg, rgba(255, 191, 163, 0.16) 0%, rgba(48, 33, 63, 0.65) 75%)'
                      : undefined,
                  textAlign: 'center',
                }}
              >
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 800, color: medalColor(entry.rank), marginBottom: '0.75rem' }}>
                  <Medal size={20} /> Rank #{entry.rank}
                </div>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '16px',
                    background: entry.avatarColor || 'var(--gradient-brand)',
                    color: '#ffffff',
                    fontWeight: 800,
                    fontSize: '1.15rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 0.75rem',
                  }}
                >
                  {entry.name?.slice(0, 2).toUpperCase()}
                </div>
                <h3 style={{ fontSize: '1.1rem' }}>{entry.name}</h3>
                <p className="text-xs text-muted" style={{ marginBottom: '0.85rem' }}>
                  {entry.institution || 'Quizify Learner'}
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', fontSize: '0.88rem' }}>
                  <div>
                    <div className="text-xs text-muted">Marks</div>
                    <strong style={{ color: 'var(--primary)' }}>{entry.totalMarks} pts</strong>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Accuracy</div>
                    <strong style={{ color: '#6EE7B7' }}>{entry.averagePercentage}%</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Full Rankings Table */}
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Student</th>
                  <th>Quizzes</th>
                  <th>Total Marks</th>
                  <th>Avg Score</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={entry.studentId}>
                    <td>
                      <span style={{ fontWeight: 800, color: medalColor(entry.rank) }}>
                        #{entry.rank}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                        <div
                          style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '10px',
                            background: entry.avatarColor || '#6D28D9',
                            color: '#ffffff',
                            fontWeight: 700,
                            fontSize: '0.8rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {entry.name?.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{entry.name}</div>
                          {entry.institution && <div className="text-xs text-muted">{entry.institution}</div>}
                        </div>
                      </div>
                    </td>
                    <td>{entry.quizzesAttempted}</td>
                    <td>
                      <strong>{entry.totalMarks}</strong> pts
                    </td>
                    <td>
                      <span className="badge badge-blue">{entry.averagePercentage}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
