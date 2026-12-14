import { useEffect, useRef, useState } from 'react';
import { Radio, Play, SkipForward, Square, Users, Trophy, AlertCircle } from 'lucide-react';
import { liveAPI, quizAPI } from '../services/api';
import { createLiveSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function HostLiveQuizPage() {
  const { token } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [questionDuration, setQuestionDuration] = useState(20);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const [sessionPin, setSessionPin] = useState('');
  const [status, setStatus] = useState('idle'); // idle | waiting | active | question_result | finished
  const [participants, setParticipants] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [answerProgress, setAnswerProgress] = useState({ answeredCount: 0, totalParticipants: 0 });
  const [leaderboard, setLeaderboard] = useState([]);
  const [secondsLeft, setSecondsLeft] = useState(0);

  const socketRef = useRef(null);

  useEffect(() => {
    quizAPI
      .list({ mine: 'true' })
      .then((res) => {
        const list = res.data.quizzes || [];
        setQuizzes(list);
        if (list.length > 0) setSelectedQuizId(list[0]._id);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load your quizzes.'))
      .finally(() => setLoading(false));

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    if (status !== 'active' || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [status, secondsLeft]);

  const connectHostSocket = (pin) => {
    if (socketRef.current) socketRef.current.disconnect();
    const socket = createLiveSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('host:join', { pin, token });
    });

    socket.on('live:host_state', (data) => {
      setStatus(data.status);
      setParticipants(data.participants || []);
    });

    socket.on('live:participants', (data) => {
      setParticipants(data.participants || []);
    });

    socket.on('live:question', (data) => {
      setStatus('active');
      setCurrentQuestion(data);
      setSecondsLeft(data.durationSeconds);
      setAnswerProgress({ answeredCount: 0, totalParticipants: participants.length });
    });

    socket.on('live:answer_progress', (data) => {
      setAnswerProgress(data);
    });

    socket.on('live:question_result', (data) => {
      setStatus('question_result');
      setLeaderboard(data.leaderboard || []);
      setParticipants(data.leaderboard || []);
    });

    socket.on('live:finished', (data) => {
      setStatus('finished');
      setLeaderboard(data.leaderboard || []);
    });

    socket.on('live:error', (err) => {
      setError(err.message);
    });
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const res = await liveAPI.create({
        quizId: selectedQuizId,
        questionDurationSeconds: Number(questionDuration),
      });
      const pin = res.data.session.pin;
      setSessionPin(pin);
      setStatus('waiting');
      setParticipants([]);
      setLeaderboard([]);
      connectHostSocket(pin);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to start live session.');
    } finally {
      setCreating(false);
    }
  };

  const emitHostAction = (event) => {
    if (!socketRef.current || !sessionPin) return;
    socketRef.current.emit(event, { pin: sessionPin, token });
  };

  if (loading) return <LoadingSpinner label="Loading live quiz studio..." />;

  return (
    <div style={{ maxWidth: '920px' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <span className="badge badge-purple" style={{ marginBottom: '0.5rem' }}>
          <Radio size={14} /> Real-Time Competition
        </span>
        <h1 style={{ fontSize: '1.7rem' }}>Live Quiz Host Arena</h1>
        <p className="text-muted text-sm">
          Generate a live game PIN, let students join in real time, and control questions with a synchronized timer.
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {status === 'idle' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Launch a Live Quiz Session</h2>
          {quizzes.length === 0 ? (
            <p className="text-muted text-sm">Create at least one quiz in your Host Dashboard before starting a live session.</p>
          ) : (
            <form onSubmit={handleCreateSession}>
              <div className="form-group">
                <label className="form-label" htmlFor="live-quiz-select">Select Quiz</label>
                <select
                  id="live-quiz-select"
                  className="select"
                  value={selectedQuizId}
                  onChange={(e) => setSelectedQuizId(e.target.value)}
                >
                  {quizzes.map((q) => (
                    <option key={q._id} value={q._id}>
                      {q.title} ({q.questions?.length || q.questionCount} questions)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="live-q-sec">Seconds per Question</label>
                <input
                  id="live-q-sec"
                  type="number"
                  min={5}
                  max={120}
                  className="input"
                  value={questionDuration}
                  onChange={(e) => setQuestionDuration(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={creating}>
                <Radio size={18} />
                {creating ? 'Generating PIN...' : 'Generate Live Session PIN'}
              </button>
            </form>
          )}
        </div>
      )}

      {status !== 'idle' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* PIN Banner */}
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, rgba(198, 168, 255, 0.24) 0%, rgba(48, 33, 63, 0.85) 60%, rgba(255, 191, 163, 0.22) 100%)',
              borderColor: 'rgba(198, 168, 255, 0.35)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div>
              <div style={{ fontSize: '0.85rem', color: 'var(--highlight)' }}>Join at /live with Game PIN</div>
              <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontSize: '2.6rem', fontWeight: 800, letterSpacing: '0.12em', color: '#F8F4FF' }}>
                {sessionPin}
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="badge badge-blue" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
                <Users size={15} /> {participants.length} Joined
              </span>
              {status === 'waiting' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => emitHostAction('host:start')}
                >
                  <Play size={17} /> Start Quiz
                </button>
              )}
              {status === 'active' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => emitHostAction('host:end_question')}
                >
                  <Square size={16} /> End Question Now
                </button>
              )}
              {status === 'question_result' && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => emitHostAction('host:next')}
                >
                  <SkipForward size={17} /> Next Question
                </button>
              )}
            </div>
          </div>

          {status === 'active' && currentQuestion && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span className="badge badge-blue">
                  Question {currentQuestion.questionIndex + 1} / {currentQuestion.totalQuestions}
                </span>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <span className="text-sm text-muted">
                    Answers: {answerProgress.answeredCount} / {participants.length}
                  </span>
                  <span className={`timer-pill ${secondsLeft <= 5 ? 'urgent' : ''}`}>{secondsLeft}s</span>
                </div>
              </div>
              <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>{currentQuestion.questionText}</h2>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                {currentQuestion.options.map((opt, idx) => (
                  <div key={idx} style={{ padding: '0.85rem 1rem', borderRadius: '12px', background: 'rgba(33, 23, 46, 0.55)', border: '1px solid var(--border)' }}>
                    <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(status === 'waiting' || status === 'question_result' || status === 'finished') && (
            <div className="card">
              <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Trophy size={19} color="#eab308" />
                {status === 'waiting' ? 'Lobby Participants' : status === 'finished' ? 'Final Live Leaderboard' : 'Live Standings'}
              </h3>
              {(leaderboard.length > 0 ? leaderboard : participants).length === 0 ? (
                <p className="text-muted text-sm">Waiting for students to join with PIN {sessionPin}...</p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Participant</th>
                        <th>Correct</th>
                        <th>Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(leaderboard.length > 0 ? leaderboard : participants).map((p) => (
                        <tr key={p.participantId || p.name}>
                          <td><strong>#{p.rank}</strong></td>
                          <td style={{ fontWeight: 600 }}>{p.name}</td>
                          <td>{p.correctCount}</td>
                          <td><strong>{p.score}</strong> pts</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {status === 'finished' && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ marginTop: '1rem' }}
                  onClick={() => {
                    setStatus('idle');
                    setSessionPin('');
                  }}
                >
                  Host Another Session
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
