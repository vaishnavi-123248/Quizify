import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  AlertCircle,
  CheckCircle2,
  LayoutGrid,
  X,
} from 'lucide-react';
import { attemptAPI, quizAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const formatTime = (seconds) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export default function QuizAttemptPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showJumpModal, setShowJumpModal] = useState(false);

  const answersRef = useRef({});
  const totalDurationRef = useRef(0);
  const submittedRef = useRef(false);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const res = await quizAPI.getById(id);
        const qData = res.data.quiz;
        setQuiz(qData);
        const durationSec = (Number(qData.durationMinutes) || 10) * 60;
        totalDurationRef.current = durationSec;
        setSecondsLeft(durationSec);
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load quiz.');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [id]);

  const handleSubmitQuiz = useCallback(
    async (isAuto = false) => {
      if (!quiz || submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setShowConfirmModal(false);

      const formattedAnswers = quiz.questions.map((q) => ({
        questionId: q._id,
        selectedOptionIndex:
          answersRef.current[q._id] !== undefined ? answersRef.current[q._id] : null,
      }));

      const timeTaken = Math.max(0, totalDurationRef.current - secondsLeft);

      try {
        const res = await attemptAPI.submit({
          quizId: quiz._id,
          answers: formattedAnswers,
          timeTakenSeconds: timeTaken,
          autoSubmitted: isAuto,
        });
        navigate(`/results/${res.data.attempt._id}`, { replace: true });
      } catch (err) {
        submittedRef.current = false;
        setSubmitting(false);
        setError(err.response?.data?.message || 'Failed to submit quiz. Please try again.');
      }
    },
    [quiz, navigate, secondsLeft]
  );

  useEffect(() => {
    if (!quiz || loading) return;
    if (secondsLeft <= 0) {
      handleSubmitQuiz(true);
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [quiz, loading, secondsLeft, handleSubmitQuiz]);

  if (loading) return <LoadingSpinner fullScreen label="Preparing your quiz..." />;

  if (error && !quiz) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '640px' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const questions = quiz.questions || [];
  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const isUrgent = secondsLeft <= 60;
  const stepPct = questions.length > 0 ? Math.round(((currentIdx + 1) / questions.length) * 100) : 0;

  const selectOption = (qId, optionIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: optionIndex,
    }));
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(circle at top right, rgba(255, 173, 135, 0.16), transparent 42%), radial-gradient(circle at bottom left, rgba(139, 92, 246, 0.12), transparent 45%), var(--bg)',
        paddingBottom: '3.5rem',
      }}
    >
      {/* Focused Quiz Header */}
      <div
        style={{
          background: 'rgba(33, 23, 46, 0.85)',
          backdropFilter: 'blur(16px)',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
          padding: '0.85rem 0 0',
        }}
      >
        <div className="container" style={{ maxWidth: '840px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', paddingBottom: '0.85rem' }}>
          <div>
            <h1 style={{ fontSize: '1.1rem' }}>{quiz.title}</h1>
            <span className="text-xs text-muted">
              Question {currentIdx + 1} of {questions.length} • {answeredCount} answered
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowJumpModal(true)}
            >
              <LayoutGrid size={15} /> Questions ({answeredCount}/{questions.length})
            </button>
            <div className={`timer-pill ${isUrgent ? 'urgent' : ''}`}>
              <Clock size={16} />
              <span>{formatTime(secondsLeft)}</span>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowConfirmModal(true)}
              disabled={submitting}
            >
              <Send size={15} />
              Submit
            </button>
          </div>
        </div>
        <div style={{ height: '4px', width: '100%', background: 'var(--lavender-tint)' }}>
          <div
            style={{
              height: '100%',
              width: `${stepPct}%`,
              background: 'linear-gradient(90deg, #6D28D9 0%, #FFAD87 100%)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* One-Question-at-a-Time Focused Stage */}
      <div className="container" style={{ maxWidth: '780px', marginTop: '2.25rem' }}>
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Quick dot progress strip */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1.35rem' }}>
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const isAns = answers[q._id] !== undefined;
            return (
              <button
                key={q._id}
                type="button"
                aria-label={`Go to question ${idx + 1}`}
                onClick={() => setCurrentIdx(idx)}
                style={{
                  width: isCurrent ? '28px' : '12px',
                  height: '12px',
                  borderRadius: '9999px',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  background: isCurrent
                    ? 'var(--gradient-brand)'
                    : isAns
                    ? '#C6A8FF'
                    : 'rgba(198, 168, 255, 0.22)',
                }}
              />
            );
          })}
        </div>

        <div
          key={currentQ._id}
          className="card animate-question"
          style={{
            padding: '2.1rem',
            borderRadius: '24px',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="badge badge-plum">
              Question {currentIdx + 1} / {questions.length}
            </span>
            <span className="badge badge-purple">
              {currentQ.marks} {currentQ.marks === 1 ? 'Mark' : 'Marks'}
            </span>
          </div>

          <h2 style={{ fontSize: 'clamp(1.2rem, 2.2vw, 1.42rem)', marginBottom: '1.65rem', lineHeight: 1.45 }}>
            {currentQ.questionText}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {currentQ.options.map((opt, idx) => {
              const isSelected = answers[currentQ._id] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`option-btn ${isSelected ? 'selected' : ''}`}
                  onClick={() => selectOption(currentQ._id, idx)}
                >
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span style={{ flex: 1 }}>{opt}</span>
                  {isSelected && <CheckCircle2 size={20} color="#FFBFA3" />}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '2.1rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border)',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              className="btn btn-outline"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => i - 1)}
            >
              <ChevronLeft size={18} /> Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setCurrentIdx((i) => i + 1)}
              >
                Next Question <ChevronRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setShowConfirmModal(true)}
                disabled={submitting}
              >
                <Send size={16} /> Finish & Submit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigator Modal */}
      {showJumpModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem' }}>Jump to Question</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowJumpModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="palette-grid" style={{ marginBottom: '1.15rem' }}>
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = answers[q._id] !== undefined;
                return (
                  <button
                    key={q._id}
                    type="button"
                    className={`palette-btn ${isCurrent ? 'current' : isAnswered ? 'answered' : ''}`}
                    onClick={() => {
                      setCurrentIdx(idx);
                      setShowJumpModal(false);
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--muted)' }}>
              <span>Answered: {answeredCount}</span>
              <span>Unanswered: {unansweredCount}</span>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Submit Quiz?</h3>
            <p className="text-muted text-sm" style={{ marginBottom: '1rem' }}>
              You have answered <strong>{answeredCount}</strong> out of <strong>{questions.length}</strong> questions.
              {unansweredCount > 0 && ` (${unansweredCount} unanswered)`}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setShowConfirmModal(false)}
                disabled={submitting}
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleSubmitQuiz(false)}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
