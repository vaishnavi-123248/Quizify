import { useEffect, useRef, useState } from 'react';
import { Radio, Trophy, CheckCircle2, XCircle, AlertCircle, Clock } from 'lucide-react';
import { createLiveSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';

export default function LiveJoinPage() {
  const { user } = useAuth();
  const [pin, setPin] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [error, setError] = useState('');

  const [phase, setPhase] = useState('join'); // join | waiting | question | result | finished
  const [sessionMeta, setSessionMeta] = useState(null);
  const [participantId, setParticipantId] = useState('');
  const [question, setQuestion] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [questionResult, setQuestionResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);

  const socketRef = useRef(null);

  useEffect(() => {
    if (user?.name && !name) {
      setName(user.name);
    }
  }, [user, name]);

  useEffect(() => {
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
    };
  }, []);

  useEffect(() => {
    if (phase !== 'question' || secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [phase, secondsLeft]);

  const handleJoin = (e) => {
    e.preventDefault();
    setError('');
    const cleanPin = pin.trim();
    const cleanName = name.trim();
    if (!cleanPin || cleanName.length < 2) {
      setError('Enter a valid 6-digit PIN and your name.');
      return;
    }

    if (socketRef.current) socketRef.current.disconnect();
    const socket = createLiveSocket();
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('student:join', {
        pin: cleanPin,
        name: cleanName,
        userId: user?._id || null,
      });
    });

    socket.on('live:joined', (data) => {
      setParticipantId(data.participantId);
      setSessionMeta(data);
      setPhase(data.status === 'active' ? 'question' : 'waiting');
    });

    socket.on('live:question', (data) => {
      setQuestion(data);
      setSelectedIdx(null);
      setQuestionResult(null);
      setSecondsLeft(data.durationSeconds);
      setPhase('question');
    });

    socket.on('live:answer_ack', ({ selectedOptionIndex }) => {
      setSelectedIdx(selectedOptionIndex);
    });

    socket.on('live:question_result', (data) => {
      setQuestionResult(data);
      setLeaderboard(data.leaderboard || []);
      setPhase('result');
    });

    socket.on('live:finished', (data) => {
      setLeaderboard(data.leaderboard || []);
      setPhase('finished');
    });

    socket.on('live:error', (err) => {
      setError(err.message);
    });
  };

  const submitAnswer = (optIdx) => {
    if (selectedIdx !== null || !socketRef.current || !question) return;
    setSelectedIdx(optIdx);
    socketRef.current.emit('student:submit_answer', {
      pin: pin.trim(),
      participantId,
      questionIndex: question.questionIndex,
      selectedOptionIndex: optIdx,
    });
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem', maxWidth: '720px' }}>
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {phase === 'join' && (
        <div className="card" style={{ padding: '2rem', borderRadius: '20px', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
            <span className="badge badge-purple" style={{ marginBottom: '0.65rem' }}>
              <Radio size={14} /> Live Quiz Competition
            </span>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Join a Live Quiz</h1>
            <p className="text-muted text-sm">Enter the 6-digit Game PIN shared by your instructor.</p>
          </div>

          <form onSubmit={handleJoin}>
            <div className="form-group">
              <label className="form-label" htmlFor="live-pin">Game PIN</label>
              <input
                id="live-pin"
                type="text"
                className="input"
                style={{ fontSize: '1.35rem', fontWeight: 700, textAlign: 'center', letterSpacing: '0.18em' }}
                placeholder="123456"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="live-name">Your Display Name</label>
              <input
                id="live-name"
                type="text"
                className="input"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              Join Live Arena
            </button>
          </form>
        </div>
      )}

      {phase === 'waiting' && (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <span className="badge badge-blue" style={{ marginBottom: '0.85rem' }}>Connected to PIN {pin}</span>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{sessionMeta?.quizTitle}</h2>
          <p className="text-muted">
            You're in as <strong>{name}</strong>! Waiting for the host to launch the first question...
          </p>
        </div>
      )}

      {phase === 'question' && question && (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span className="badge badge-blue">
              Question {question.questionIndex + 1} / {question.totalQuestions}
            </span>
            <span className={`timer-pill ${secondsLeft <= 5 ? 'urgent' : ''}`}>
              <Clock size={15} /> {secondsLeft}s
            </span>
          </div>

          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>{question.questionText}</h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {question.options.map((opt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={selectedIdx !== null}
                onClick={() => submitAnswer(idx)}
                className={`option-btn ${selectedIdx === idx ? 'selected' : ''}`}
              >
                <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                <span>{opt}</span>
              </button>
            ))}
          </div>

          {selectedIdx !== null && (
            <div className="alert alert-info" style={{ marginTop: '1rem', marginBottom: 0 }}>
              Answer locked in! Waiting for timer / host to reveal the correct answer...
            </div>
          )}
        </div>
      )}

      {phase === 'result' && questionResult && (
        <div className="card" style={{ padding: '1.75rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
            {selectedIdx === questionResult.correctOptionIndex ? (
              <div style={{ color: '#6EE7B7', display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '1.25rem' }}>
                <CheckCircle2 size={24} /> Correct Answer!
              </div>
            ) : (
              <div style={{ color: '#FDA4AF', display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 800, fontSize: '1.25rem' }}>
                <XCircle size={24} /> Correct option was {String.fromCharCode(65 + questionResult.correctOptionIndex)}
              </div>
            )}
            {questionResult.explanation && (
              <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>{questionResult.explanation}</p>
            )}
          </div>

          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Live Standings</h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.slice(0, 8).map((p) => (
                  <tr key={p.participantId || p.name}>
                    <td><strong>#{p.rank}</strong></td>
                    <td>{p.name}</td>
                    <td><strong>{p.score}</strong> pts</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {phase === 'finished' && (
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <Trophy size={44} color="#eab308" style={{ marginBottom: '0.65rem' }} />
          <h2 style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>Live Quiz Complete!</h2>
          <p className="text-muted text-sm" style={{ marginBottom: '1.5rem' }}>Final Leaderboard</p>

          <div className="table-wrapper" style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Correct</th>
                  <th>Total Score</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((p) => (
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

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setPhase('join');
              setPin('');
            }}
          >
            Join Another Live Quiz
          </button>
        </div>
      )}
    </div>
  );
}
