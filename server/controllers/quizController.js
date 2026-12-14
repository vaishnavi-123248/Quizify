const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { validateQuizPayload } = require('../utilities/validation');
const { logActivity } = require('../utilities/activityLogger');

// GET /api/quizzes
const listQuizzes = async (req, res, next) => {
  try {
    const { q, subject, category, difficulty, course, level, mine } = req.query;
    const filter = {};

    if (mine === 'true' && req.user && ['host', 'admin'].includes(req.user.role)) {
      if (req.user.role === 'host') {
        filter.host = req.user._id;
      }
    } else {
      filter.isPublished = true;
    }

    if (subject && subject !== 'All') filter.subject = subject;
    if (category && category !== 'All') filter.category = category;
    if (difficulty && difficulty !== 'All') filter.difficulty = difficulty;
    if (course && course !== 'All') filter.course = course;
    if (level && level !== 'All') filter.level = level;
    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { subject: regex },
        { category: regex },
        { topicTitle: regex },
      ];
    }

    const quizzes = await Quiz.find(filter)
      .populate('host', 'name institution avatarColor')
      .populate('course', 'title slug iconKey accentColor')
      .sort({ createdAt: -1 });

    // Strip correct answers from listing unless host is viewing their own quizzes
    const isHostManageView = mine === 'true' && req.user && ['host', 'admin'].includes(req.user.role);
    const sanitized = quizzes.map((quiz) => {
      if (isHostManageView) {
        return quiz.toObject();
      }
      const obj = quiz.toStudentView();
      return obj;
    });

    const [subjects, categories] = await Promise.all([
      Quiz.distinct('subject', { isPublished: true }),
      Quiz.distinct('category', { isPublished: true }),
    ]);

    res.json({
      quizzes: sanitized,
      filters: {
        subjects: subjects.sort(),
        categories: categories.sort(),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/quizzes/:id
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('host', 'name institution avatarColor')
      .populate('course', 'title slug iconKey accentColor');
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user.role === 'admin' || (req.user.role === 'host' && quiz.host._id.equals(req.user._id)));

    if (!quiz.isPublished && !isOwnerOrAdmin) {
      return res.status(404).json({ message: 'This quiz is not currently published.' });
    }

    // Only expose answers if host/admin explicitly requests manage/edit mode
    if (req.query.mode === 'manage' && isOwnerOrAdmin) {
      return res.json({ quiz: quiz.toObject() });
    }

    return res.json({ quiz: quiz.toStudentView() });
  } catch (err) {
    next(err);
  }
};

// POST /api/quizzes
const createQuiz = async (req, res, next) => {
  try {
    const errors = validateQuizPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const {
      title,
      description,
      subject,
      category,
      difficulty,
      course,
      level,
      topicTitle,
      durationMinutes,
      questions,
      isPublished,
    } = req.body;

    const normalizedQuestions = questions.map((q) => ({
      questionText: String(q.questionText).trim(),
      options: q.options.map((o) => String(o).trim()),
      correctOptionIndex: Number(q.correctOptionIndex),
      marks: Number(q.marks || 1),
      explanation: q.explanation ? String(q.explanation).trim() : '',
    }));

    const quiz = await Quiz.create({
      title: String(title).trim(),
      description: String(description).trim(),
      subject: String(subject).trim(),
      category: String(category).trim(),
      difficulty: difficulty || 'Medium',
      course: course || null,
      level: level || 'Beginner',
      topicTitle: topicTitle ? String(topicTitle).trim() : '',
      durationMinutes: Number(durationMinutes),
      questions: normalizedQuestions,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      host: req.user._id,
    });

    await logActivity({
      actor: req.user,
      action: 'QUIZ_CREATED',
      details: `${req.user.name} created quiz "${quiz.title}" (${quiz.questions.length} questions)`,
    });

    res.status(201).json({ quiz });
  } catch (err) {
    next(err);
  }
};

// PUT /api/quizzes/:id
const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    if (req.user.role !== 'admin' && !quiz.host.equals(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to edit this quiz.' });
    }

    const errors = validateQuizPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const {
      title,
      description,
      subject,
      category,
      difficulty,
      course,
      level,
      topicTitle,
      durationMinutes,
      questions,
      isPublished,
    } = req.body;

    quiz.title = String(title).trim();
    quiz.description = String(description).trim();
    quiz.subject = String(subject).trim();
    quiz.category = String(category).trim();
    quiz.difficulty = difficulty || 'Medium';
    if (course !== undefined) quiz.course = course || null;
    if (level) quiz.level = level;
    if (topicTitle !== undefined) quiz.topicTitle = String(topicTitle || '').trim();
    quiz.durationMinutes = Number(durationMinutes);
    quiz.isPublished = isPublished !== undefined ? Boolean(isPublished) : quiz.isPublished;
    quiz.questions = questions.map((q) => ({
      ...(q._id ? { _id: q._id } : {}),
      questionText: String(q.questionText).trim(),
      options: q.options.map((o) => String(o).trim()),
      correctOptionIndex: Number(q.correctOptionIndex),
      marks: Number(q.marks || 1),
      explanation: q.explanation ? String(q.explanation).trim() : '',
    }));

    await quiz.save();

    await logActivity({
      actor: req.user,
      action: 'QUIZ_UPDATED',
      details: `${req.user.name} updated quiz "${quiz.title}"`,
    });

    res.json({ quiz });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/quizzes/:id
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    if (req.user.role !== 'admin' && !quiz.host.equals(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to delete this quiz.' });
    }

    const quizTitle = quiz.title;
    await QuizAttempt.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();

    await logActivity({
      actor: req.user,
      action: 'QUIZ_DELETED',
      details: `${req.user.name} deleted quiz "${quizTitle}"`,
    });

    res.json({ message: 'Quiz deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/quizzes/host/analytics
const getHostAnalytics = async (req, res, next) => {
  try {
    const quizFilter = req.user.role === 'admin' ? {} : { host: req.user._id };
    const quizzes = await Quiz.find(quizFilter).sort({ createdAt: -1 });
    const quizIds = quizzes.map((q) => q._id);

    const attempts = await QuizAttempt.find({ quiz: { $in: quizIds } })
      .populate('student', 'name email avatarColor institution')
      .populate('quiz', 'title subject difficulty totalMarks')
      .sort({ submittedAt: -1 });

    const totalAttempts = attempts.length;
    const avgPercentage =
      totalAttempts > 0
        ? Number((attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts).toFixed(1))
        : 0;

    // Per-quiz breakdown
    const quizStatsMap = {};
    for (const q of quizzes) {
      quizStatsMap[q._id.toString()] = {
        _id: q._id,
        title: q.title,
        subject: q.subject,
        category: q.category,
        difficulty: q.difficulty,
        durationMinutes: q.durationMinutes,
        questionCount: q.questions.length,
        totalMarks: q.totalMarks,
        isPublished: q.isPublished,
        attempts: 0,
        avgPercentage: 0,
        createdAt: q.createdAt,
      };
    }

    const sumPctByQuiz = {};
    for (const att of attempts) {
      const qid = att.quiz?._id?.toString();
      if (qid && quizStatsMap[qid]) {
        quizStatsMap[qid].attempts += 1;
        sumPctByQuiz[qid] = (sumPctByQuiz[qid] || 0) + att.percentage;
      }
    }
    for (const qid of Object.keys(sumPctByQuiz)) {
      quizStatsMap[qid].avgPercentage = Number(
        (sumPctByQuiz[qid] / quizStatsMap[qid].attempts).toFixed(1)
      );
    }

    res.json({
      summary: {
        totalQuizzes: quizzes.length,
        publishedQuizzes: quizzes.filter((q) => q.isPublished).length,
        totalAttempts,
        averageScore: avgPercentage,
      },
      quizzes: Object.values(quizStatsMap),
      recentAttempts: attempts.slice(0, 20),
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/quizzes/:id/availability
const toggleQuizAvailability = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    if (req.user.role !== 'admin' && !quiz.host.equals(req.user._id)) {
      return res.status(403).json({ message: 'You are not authorized to update availability for this quiz.' });
    }

    quiz.isPublished = typeof req.body?.isPublished === 'boolean' ? req.body.isPublished : !quiz.isPublished;
    await quiz.save();

    res.json({ quiz: { _id: quiz._id, isPublished: quiz.isPublished } });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  toggleQuizAvailability,
  getHostAnalytics,
};
