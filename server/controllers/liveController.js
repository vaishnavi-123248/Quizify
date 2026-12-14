const LiveSession = require('../models/LiveSession');
const Quiz = require('../models/Quiz');
const { logActivity } = require('../utilities/activityLogger');

const generateUniquePin = async () => {
  for (let i = 0; i < 10; i++) {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const exists = await LiveSession.findOne({ pin });
    if (!exists) return pin;
  }
  return String(Date.now()).slice(-6);
};

// POST /api/live/create
const createLiveSession = async (req, res, next) => {
  try {
    const { quizId, questionDurationSeconds = 20 } = req.body;
    if (!quizId) {
      return res.status(400).json({ message: 'Please select a quiz to host live.' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    if (req.user.role !== 'admin' && !quiz.host.equals(req.user._id)) {
      return res.status(403).json({ message: 'You can only host live sessions for your own quizzes.' });
    }

    const pin = await generateUniquePin();
    const duration = Math.min(120, Math.max(5, Number(questionDurationSeconds) || 20));

    const session = await LiveSession.create({
      pin,
      quiz: quiz._id,
      host: req.user._id,
      questionDurationSeconds: duration,
      status: 'waiting',
    });

    await logActivity({
      actor: req.user,
      action: 'LIVE_SESSION_CREATED',
      details: `${req.user.name} created live quiz PIN ${pin} for "${quiz.title}"`,
    });

    res.status(201).json({
      session: {
        _id: session._id,
        pin: session.pin,
        status: session.status,
        questionDurationSeconds: session.questionDurationSeconds,
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          subject: quiz.subject,
          questionCount: quiz.questions.length,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/live/my
const getMyLiveSessions = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { host: req.user._id };
    const sessions = await LiveSession.find(filter)
      .populate('quiz', 'title subject difficulty')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ sessions });
  } catch (err) {
    next(err);
  }
};

// GET /api/live/:pin
const getLiveSessionByPin = async (req, res, next) => {
  try {
    const session = await LiveSession.findOne({ pin: String(req.params.pin).trim() })
      .populate('quiz', 'title subject category difficulty questions._id')
      .populate('host', 'name');

    if (!session) {
      return res.status(404).json({ message: 'No live quiz found with that PIN.' });
    }

    res.json({
      session: {
        _id: session._id,
        pin: session.pin,
        status: session.status,
        currentQuestionIndex: session.currentQuestionIndex,
        questionDurationSeconds: session.questionDurationSeconds,
        participantCount: session.participants.length,
        hostName: session.host?.name || 'Host',
        quiz: {
          _id: session.quiz?._id,
          title: session.quiz?.title,
          subject: session.quiz?.subject,
          difficulty: session.quiz?.difficulty,
          questionCount: session.quiz?.questions?.length || 0,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createLiveSession,
  getMyLiveSessions,
  getLiveSessionByPin,
};
