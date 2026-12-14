const LiveSession = require('../models/LiveSession');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { verifyToken } = require('./jwt');

const activeTimers = new Map();

const clearSessionTimer = (pin) => {
  const timer = activeTimers.get(pin);
  if (timer) {
    clearTimeout(timer);
    activeTimers.delete(pin);
  }
};

const formatLeaderboard = (participants = []) => {
  return [...participants]
    .sort((a, b) => b.score - a.score || b.correctCount - a.correctCount)
    .map((p, idx) => ({
      rank: idx + 1,
      participantId: p._id,
      name: p.name,
      score: p.score,
      correctCount: p.correctCount,
    }));
};

const revealQuestionResult = async (io, pin) => {
  clearSessionTimer(pin);
  try {
    const session = await LiveSession.findOne({ pin }).populate('quiz');
    if (!session || !session.quiz) return;
    if (session.status !== 'active') return;

    const qIdx = session.currentQuestionIndex;
    const question = session.quiz.questions[qIdx];
    session.status = 'question_result';
    await session.save();

    io.to(`live:${pin}`).emit('live:question_result', {
      questionIndex: qIdx,
      correctOptionIndex: question ? question.correctOptionIndex : 0,
      explanation: question ? question.explanation : '',
      leaderboard: formatLeaderboard(session.participants),
      hasMoreQuestions: qIdx + 1 < session.quiz.questions.length,
    });
  } catch (err) {
    console.error('Error revealing live question result:', err.message);
  }
};

const setupLiveSocket = (io) => {
  io.on('connection', (socket) => {
    socket.on('host:join', async ({ pin, token }) => {
      try {
        if (!token || !pin) {
          return socket.emit('live:error', { message: 'PIN and host token are required.' });
        }
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.id);
        if (!user || !['host', 'admin'].includes(user.role)) {
          return socket.emit('live:error', { message: 'Only hosts can manage live sessions.' });
        }

        const session = await LiveSession.findOne({ pin: String(pin).trim() }).populate('quiz');
        if (!session) {
          return socket.emit('live:error', { message: 'Live session not found.' });
        }
        if (user.role !== 'admin' && !session.host.equals(user._id)) {
          return socket.emit('live:error', { message: 'You do not own this live session.' });
        }

        socket.join(`live:${session.pin}`);
        socket.emit('live:host_state', {
          pin: session.pin,
          status: session.status,
          currentQuestionIndex: session.currentQuestionIndex,
          questionDurationSeconds: session.questionDurationSeconds,
          quizTitle: session.quiz?.title,
          totalQuestions: session.quiz?.questions?.length || 0,
          participants: formatLeaderboard(session.participants),
        });
      } catch (err) {
        socket.emit('live:error', { message: 'Failed to authenticate live host session.' });
      }
    });

    socket.on('student:join', async ({ pin, name, userId }) => {
      try {
        const cleanPin = String(pin || '').trim();
        const cleanName = String(name || '').trim();
        if (!cleanPin || cleanName.length < 2) {
          return socket.emit('live:error', { message: 'Enter a valid 6-digit PIN and your name.' });
        }

        const session = await LiveSession.findOne({ pin: cleanPin }).populate('quiz');
        if (!session || !session.quiz) {
          return socket.emit('live:error', { message: 'Live quiz session not found for that PIN.' });
        }
        if (session.status === 'finished') {
          return socket.emit('live:error', { message: 'This live quiz session has already finished.' });
        }

        let participant = session.participants.find(
          (p) =>
            (userId && p.user && p.user.toString() === String(userId)) ||
            p.name.toLowerCase() === cleanName.toLowerCase()
        );

        if (participant) {
          participant.socketId = socket.id;
        } else {
          session.participants.push({
            socketId: socket.id,
            user: userId || null,
            name: cleanName,
            score: 0,
            correctCount: 0,
            answers: [],
          });
          participant = session.participants[session.participants.length - 1];
        }

        await session.save();
        socket.join(`live:${cleanPin}`);

        socket.emit('live:joined', {
          pin: cleanPin,
          participantId: participant._id,
          name: participant.name,
          status: session.status,
          quizTitle: session.quiz.title,
          subject: session.quiz.subject,
          totalQuestions: session.quiz.questions.length,
        });

        io.to(`live:${cleanPin}`).emit('live:participants', {
          participants: formatLeaderboard(session.participants),
        });

        // If a question is currently active, sync the joining student
        if (session.status === 'active' && session.currentQuestionIndex >= 0) {
          const q = session.quiz.questions[session.currentQuestionIndex];
          if (q) {
            socket.emit('live:question', {
              questionIndex: session.currentQuestionIndex,
              totalQuestions: session.quiz.questions.length,
              questionText: q.questionText,
              options: q.options,
              marks: q.marks,
              durationSeconds: session.questionDurationSeconds,
            });
          }
        }
      } catch (err) {
        socket.emit('live:error', { message: 'Unable to join live quiz session.' });
      }
    });

    const advanceQuestion = async ({ pin, token }) => {
      try {
        const decoded = verifyToken(token);
        const session = await LiveSession.findOne({ pin: String(pin).trim() }).populate('quiz');
        if (!session || !session.quiz) {
          return socket.emit('live:error', { message: 'Live session not found.' });
        }
        if (decoded.role !== 'admin' && session.host.toString() !== decoded.id) {
          return socket.emit('live:error', { message: 'Unauthorized host action.' });
        }

        clearSessionTimer(session.pin);
        const nextIndex = session.currentQuestionIndex + 1;

        if (nextIndex >= session.quiz.questions.length) {
          session.status = 'finished';
          session.endedAt = new Date();
          await session.save();
          return io.to(`live:${session.pin}`).emit('live:finished', {
            leaderboard: formatLeaderboard(session.participants),
          });
        }

        session.currentQuestionIndex = nextIndex;
        session.status = 'active';
        if (!session.startedAt) session.startedAt = new Date();
        await session.save();

        const q = session.quiz.questions[nextIndex];
        io.to(`live:${session.pin}`).emit('live:question', {
          questionIndex: nextIndex,
          totalQuestions: session.quiz.questions.length,
          questionText: q.questionText,
          options: q.options,
          marks: q.marks,
          durationSeconds: session.questionDurationSeconds,
        });

        const timer = setTimeout(() => {
          revealQuestionResult(io, session.pin);
        }, session.questionDurationSeconds * 1000);
        activeTimers.set(session.pin, timer);
      } catch (err) {
        socket.emit('live:error', { message: 'Failed to advance live question.' });
      }
    };

    socket.on('host:start', advanceQuestion);
    socket.on('host:next', advanceQuestion);

    socket.on('host:end_question', async ({ pin, token }) => {
      try {
        const decoded = verifyToken(token);
        const session = await LiveSession.findOne({ pin: String(pin).trim() });
        if (!session) return;
        if (decoded.role !== 'admin' && session.host.toString() !== decoded.id) return;
        await revealQuestionResult(io, session.pin);
      } catch {
        // ignore
      }
    });

    socket.on('host:finish', async ({ pin, token }) => {
      try {
        const decoded = verifyToken(token);
        const session = await LiveSession.findOne({ pin: String(pin).trim() });
        if (!session) return;
        if (decoded.role !== 'admin' && session.host.toString() !== decoded.id) return;
        clearSessionTimer(session.pin);
        session.status = 'finished';
        session.endedAt = new Date();
        await session.save();
        io.to(`live:${session.pin}`).emit('live:finished', {
          leaderboard: formatLeaderboard(session.participants),
        });
      } catch {
        // ignore
      }
    });

    socket.on('student:submit_answer', async ({ pin, participantId, questionIndex, selectedOptionIndex }) => {
      try {
        const cleanPin = String(pin || '').trim();
        const session = await LiveSession.findOne({ pin: cleanPin }).populate('quiz');
        if (!session || !session.quiz) return;
        if (session.status !== 'active' || session.currentQuestionIndex !== Number(questionIndex)) {
          return socket.emit('live:error', { message: 'Question submission window has closed.' });
        }

        const participant = session.participants.id(participantId);
        if (!participant) return;

        const alreadyAnswered = participant.answers.some((a) => a.questionIndex === Number(questionIndex));
        if (alreadyAnswered) return;

        const q = session.quiz.questions[Number(questionIndex)];
        if (!q) return;

        const isCorrect = Number(selectedOptionIndex) === q.correctOptionIndex;
        const points = isCorrect ? (Number(q.marks) || 1) * 100 : 0;

        participant.answers.push({
          questionIndex: Number(questionIndex),
          selectedOptionIndex: Number(selectedOptionIndex),
          isCorrect,
          points,
        });
        if (isCorrect) {
          participant.score += points;
          participant.correctCount += 1;
        }

        await session.save();

        socket.emit('live:answer_ack', {
          questionIndex: Number(questionIndex),
          selectedOptionIndex: Number(selectedOptionIndex),
        });

        const answeredCount = session.participants.filter((p) =>
          p.answers.some((a) => a.questionIndex === Number(questionIndex))
        ).length;

        io.to(`live:${cleanPin}`).emit('live:answer_progress', {
          questionIndex: Number(questionIndex),
          answeredCount,
          totalParticipants: session.participants.length,
        });
      } catch (err) {
        socket.emit('live:error', { message: 'Failed to submit live answer.' });
      }
    });
  });
};

module.exports = { setupLiveSocket };
