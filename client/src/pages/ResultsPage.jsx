import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  Award,
  Trophy,
  Eye,
  EyeOff,
  ArrowLeft,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { attemptAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const getPerformanceFeedback = (pct) => {
  if (pct >= 90) return { title: 'Outstanding Mastery!', tone: '#6EE7B7', bg: 'rgba(16, 185, 129, 0.14)', msg: 'Exceptional accuracy and strong command over this topic.' };
  if (pct >= 75) return { title: 'Great Job!', tone: '#C6A8FF', bg: 'rgba(198, 168, 255, 0.16)', msg: 'Solid understanding—review the missed questions to reach 100%.' };
  if (pct >= 50) return { title: 'Good Effort!', tone: '#FCD34D', bg: 'rgba(245, 158, 11, 0.14)', msg: 'You are on the right track. Practice a few more quizzes to sharpen weak areas.' };
  return { title: 'Keep Practicing!', tone: '#FDA4AF', bg: 'rgba(244, 63, 94, 0.15)', msg: 'Review the explanations below and retake similar quizzes to build confidence.' };
};

export default function ResultsPage() {
  const { attemptId } = useParams();
  const { getDashboardPath } = useAuth();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showReview, setShowReview] = useState(true);

  useEffect(() => {
    const loadResult = async () => {
      try {
        const res = await attemptAPI.getById(attemptId);
        setAttempt(res.data.attempt);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load quiz result.');
      } finally {
        setLoading(false);
      }
    };
    loadResult();
  }, [attemptId]);

  if (loading) return <LoadingSpinner fullScreen label="Calculating your result..." />;

  if (error || !attempt) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '680px' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Result not found.'}</span>
        </div>
        <Link to="/quizzes" className="btn btn-outline">
          Back to Quizzes
        </Link>
      </div>
    );
  }

  const feedback = getPerformanceFeedback(attempt.percentage);

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '940px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Link to={getDashboardPath()} className="btn btn-ghost btn-sm">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div style={{ display: 'flex', gap: '0.65rem' }}>
          <Link to={`/leaderboard?quizId=${attempt.quiz?._id}`} className="btn btn-outline btn-sm">
            <Trophy size={15} /> View Quiz Leaderboard
          </Link>
          <Link to="/quizzes" className="btn btn-primary btn-sm">
            Try Another Quiz
          </Link>
        </div>
      </div>

      {/* Summary Banner */}
      <div className="card" style={{ padding: '2rem', borderRadius: '20px', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ flex: 1, minWidth: '250px' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
              <span className="badge badge-blue">{attempt.quiz?.subject}</span>
              <span className="badge badge-purple">{attempt.quiz?.difficulty}</span>
              {attempt.autoSubmitted && <span className="badge badge-medium">Auto-Submitted</span>}
            </div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{attempt.quiz?.title}</h1>
            <div
              style={{
                padding: '0.9rem 1rem',
                borderRadius: '12px',
                background: feedback.bg,
                border: `1px solid ${feedback.tone}30`,
                marginTop: '0.85rem',
              }}
            >
              <div style={{ fontWeight: 700, color: feedback.tone }}>{feedback.title}</div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{feedback.msg}</div>
            </div>
          </div>

          <div
            style={{
              minWidth: '175px',
              padding: '1.35rem',
              borderRadius: '18px',
              background: 'var(--gradient-brand)',
              color: '#21172E',
              textAlign: 'center',
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <div style={{ fontSize: '0.82rem', fontWeight: 700, opacity: 0.85 }}>Final Score</div>
            <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '2.5rem', fontWeight: 800, lineHeight: 1.15 }}>
              {attempt.percentage}%
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, marginTop: '0.25rem' }}>
              {attempt.obtainedMarks} / {attempt.totalMarks} Marks
            </div>
          </div>
        </div>

        <div className="grid-4" style={{ marginTop: '1.75rem' }}>
          <div style={{ padding: '0.95rem', borderRadius: '12px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Total Questions</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{attempt.totalQuestions}</div>
          </div>
          <div style={{ padding: '0.95rem', borderRadius: '12px', background: 'var(--success-bg)', border: '1px solid rgba(110, 231, 183, 0.32)' }}>
            <div className="text-xs" style={{ color: '#6EE7B7' }}>Correct Answers</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={19} /> {attempt.correctCount}
            </div>
          </div>
          <div style={{ padding: '0.95rem', borderRadius: '12px', background: 'var(--danger-bg)', border: '1px solid rgba(253, 164, 175, 0.32)' }}>
            <div className="text-xs" style={{ color: '#FDA4AF' }}>Incorrect / Missed</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FDA4AF', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <XCircle size={19} /> {attempt.incorrectCount}
            </div>
          </div>
          <div style={{ padding: '0.95rem', borderRadius: '12px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Time Taken</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <Clock size={18} color="#C6A8FF" /> {Math.floor(attempt.timeTakenSeconds / 60)}m {attempt.timeTakenSeconds % 60}s
            </div>
          </div>
        </div>
      </div>

      {/* Toggle Answer Review */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={20} color="#FFBFA3" /> Answer Review
        </h2>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => setShowReview((v) => !v)}
        >
          {showReview ? <EyeOff size={15} /> : <Eye size={15} />}
          {showReview ? 'Hide Answer Review' : 'Review Answers'}
        </button>
      </div>

      {showReview && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {(attempt.review || []).map((item, idx) => (
            <div key={item._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-neutral">Question {idx + 1}</span>
                {item.isCorrect ? (
                  <span className="badge badge-easy">
                    <CheckCircle2 size={13} /> Correct (+{item.marksAwarded} pts)
                  </span>
                ) : (
                  <span className="badge badge-hard">
                    <XCircle size={13} /> {item.selectedOptionIndex === null ? 'Unanswered' : 'Incorrect'} (0 / {item.marks} pts)
                  </span>
                )}
              </div>

              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.9rem' }}>{item.questionText}</h3>

              <div style={{ display: 'grid', gap: '0.5rem' }}>
                {item.options.map((opt, optIdx) => {
                  const isCorrectOpt = optIdx === item.correctOptionIndex;
                  const isSelectedOpt = optIdx === item.selectedOptionIndex;
                  let bg = 'rgba(33, 23, 46, 0.55)';
                  let border = 'var(--border)';
                  if (isCorrectOpt) {
                    bg = 'rgba(16, 185, 129, 0.14)';
                    border = 'rgba(110, 231, 183, 0.5)';
                  } else if (isSelectedOpt && !isCorrectOpt) {
                    bg = 'rgba(244, 63, 94, 0.14)';
                    border = 'rgba(253, 164, 175, 0.5)';
                  }

                  return (
                    <div
                      key={optIdx}
                      style={{
                        padding: '0.65rem 0.9rem',
                        borderRadius: '10px',
                        border: `1.5px solid ${border}`,
                        background: bg,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.92rem',
                      }}
                    >
                      <span>
                        <strong>{String.fromCharCode(65 + optIdx)}.</strong> {opt}
                      </span>
                      <span className="text-xs" style={{ fontWeight: 700 }}>
                        {isCorrectOpt && <span style={{ color: '#6EE7B7' }}>✓ Correct Answer</span>}
                        {isSelectedOpt && !isCorrectOpt && <span style={{ color: '#FDA4AF' }}>✗ Your Answer</span>}
                      </span>
                    </div>
                  );
                })}
              </div>

              {item.explanation && (
                <div
                  style={{
                    marginTop: '0.85rem',
                    padding: '0.7rem 0.9rem',
                    borderRadius: '10px',
                    background: 'rgba(198, 168, 255, 0.12)',
                    border: '1px solid rgba(198, 168, 255, 0.25)',
                    fontSize: '0.86rem',
                    color: 'var(--highlight)',
                  }}
                >
                  <strong>Explanation:</strong> {item.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
