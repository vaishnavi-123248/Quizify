import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  HelpCircle,
  Award,
  User as UserIcon,
  Play,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { quizAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function QuizDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const res = await quizAPI.getById(id);
        setQuiz(res.data.quiz);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load quiz details.');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading quiz details..." />;

  if (error || !quiz) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '680px' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Quiz not found.'}</span>
        </div>
        <Link to="/quizzes" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Library
        </Link>
      </div>
    );
  }

  const questionCount = quiz.questionCount ?? quiz.questions?.length ?? 0;

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '880px' }}>
      <Link to="/quizzes" className="btn btn-ghost btn-sm" style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Back to Quiz Library
      </Link>

      <div className="card" style={{ padding: '2rem', borderRadius: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <span className="badge badge-blue">{quiz.subject}</span>
          <span className="badge badge-purple">{quiz.category}</span>
          <span className={`badge badge-${quiz.difficulty?.toLowerCase()}`}>{quiz.difficulty}</span>
        </div>

        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: '0.75rem' }}>{quiz.title}</h1>
        <p className="text-muted" style={{ fontSize: '1.02rem', marginBottom: '1.75rem' }}>
          {quiz.description}
        </p>

        <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
          <div style={{ padding: '1rem', borderRadius: '14px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Questions</div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
              <HelpCircle size={18} color="#C6A8FF" /> {questionCount} MCQs
            </div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '14px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Time Limit</div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
              <Clock size={18} color="#FFBFA3" /> {quiz.durationMinutes} Mins
            </div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '14px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Total Marks</div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.25rem' }}>
              <Award size={18} color="#6EE7B7" /> {quiz.totalMarks} Pts
            </div>
          </div>
          <div style={{ padding: '1rem', borderRadius: '14px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
            <div className="text-xs text-muted">Created By</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.35rem' }}>
              <UserIcon size={17} color="#E6D9FF" /> {quiz.host?.name || 'Educator'}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '1.1rem 1.25rem',
            borderRadius: '14px',
            background: 'var(--gradient-soft)',
            border: '1px solid var(--border-strong)',
            marginBottom: '1.75rem',
          }}
        >
          <h3 style={{ fontSize: '1rem', marginBottom: '0.55rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck size={18} color="#C6A8FF" /> Assessment Guidelines
          </h3>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'grid', gap: '0.35rem' }}>
            <li>Each question has 4 options with one correct answer.</li>
            <li>You can jump between questions freely using the question navigator.</li>
            <li>The countdown timer starts as soon as you begin and auto-submits when time expires.</li>
            <li>Results and detailed answer explanations are calculated immediately upon submission.</li>
          </ul>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.85rem', flexWrap: 'wrap' }}>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => navigate(`/quizzes/${quiz._id}/attempt`)}
              className="btn btn-primary btn-lg"
            >
              <Play size={18} /> Start Quiz Now
            </button>
          ) : (
            <Link to="/login" state={{ from: { pathname: `/quizzes/${quiz._id}/attempt` } }} className="btn btn-primary btn-lg">
              Log In to Start Quiz
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
