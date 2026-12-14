const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const User = require('../models/User');
const { logActivity } = require('../utilities/activityLogger');

const buildReviewPayload = (attemptDoc, quizDoc) => {
  const answerMap = new Map(
    attemptDoc.answers.map((a) => [a.questionId.toString(), a])
  );

  const reviewQuestions = quizDoc.questions.map((q) => {
    const ans = answerMap.get(q._id.toString());
    return {
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
      correctOptionIndex: q.correctOptionIndex,
      selectedOptionIndex: ans ? ans.selectedOptionIndex : null,
      isCorrect: ans ? ans.isCorrect : false,
      marks: q.marks,
      marksAwarded: ans ? ans.marksAwarded : 0,
      explanation: q.explanation || '',
    };
  });

  return reviewQuestions;
};

// POST /api/attempts/submit
const submitAttempt = async (req, res, next) => {
  try {
    const { quizId, answers = [], timeTakenSeconds = 0, autoSubmitted = false } = req.body;

    if (!quizId) {
      return res.status(400).json({ message: 'quizId is required.' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz || !quiz.isPublished) {
      return res.status(404).json({ message: 'Quiz not found or unavailable.' });
    }

    // Build lookup map of submitted answers by questionId
    const submittedMap = new Map();
    if (Array.isArray(answers)) {
      for (const item of answers) {
        if (item && item.questionId) {
          const idx = item.selectedOptionIndex;
          submittedMap.set(
            String(item.questionId),
            idx !== null && idx !== undefined && idx !== '' ? Number(idx) : null
          );
        }
      }
    }

    let correctCount = 0;
    let incorrectCount = 0;
    let unansweredCount = 0;
    let obtainedMarks = 0;
    let totalMarks = 0;

    const evaluatedAnswers = quiz.questions.map((question) => {
      const qMarks = Number(question.marks || 1);
      totalMarks += qMarks;

      const selected = submittedMap.has(question._id.toString())
        ? submittedMap.get(question._id.toString())
        : null;

      const isAnswered = selected !== null && Number.isInteger(selected) && selected >= 0 && selected <= 3;
      const isCorrect = isAnswered && selected === question.correctOptionIndex;

      if (!isAnswered) {
        unansweredCount += 1;
        incorrectCount += 1;
      } else if (isCorrect) {
        correctCount += 1;
        obtainedMarks += qMarks;
      } else {
        incorrectCount += 1;
      }

      return {
        questionId: question._id,
        selectedOptionIndex: isAnswered ? selected : null,
        isCorrect,
        marksAwarded: isCorrect ? qMarks : 0,
      };
    });

    const totalQuestions = quiz.questions.length;
    const percentage = totalMarks > 0 ? Number(((obtainedMarks / totalMarks) * 100).toFixed(1)) : 0;

    const attempt = await QuizAttempt.create({
      quiz: quiz._id,
      student: req.user._id,
      answers: evaluatedAnswers,
      totalQuestions,
      correctCount,
      incorrectCount,
      unansweredCount,
      totalMarks,
      obtainedMarks,
      percentage,
      timeTakenSeconds: Math.max(0, Number(timeTakenSeconds) || 0),
      autoSubmitted: Boolean(autoSubmitted),
    });

    await Quiz.findByIdAndUpdate(quiz._id, { $inc: { attemptCount: 1 } });

    if (quiz.course && mongoose.connection.readyState === 1) {
      await User.findByIdAndUpdate(req.user._id, {
        $addToSet: { enrolledCourses: quiz.course },
      });
    }

    await logActivity({
      actor: req.user,
      action: 'QUIZ_SUBMITTED',
      details: `${req.user.name} completed "${quiz.title}" scoring ${obtainedMarks}/${totalMarks} (${percentage}%)`,
    });

    res.status(201).json({
      attempt: {
        ...attempt.toObject(),
        quiz: {
          _id: quiz._id,
          title: quiz.title,
          subject: quiz.subject,
          category: quiz.category,
          difficulty: quiz.difficulty,
        },
        review: buildReviewPayload(attempt, quiz),
      },
    });
  } catch (err) {
    next(err);
  }
};

const computeStreakAndAnalytics = (validAttempts) => {
  const toDayKey = (d) => {
    const dt = new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const countByDay = new Map();
  for (const att of validAttempts) {
    const key = toDayKey(att.submittedAt || att.createdAt || new Date());
    countByDay.set(key, (countByDay.get(key) || 0) + 1);
  }

  // Last 7 days activity array (oldest -> today)
  const weeklyActivity = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = toDayKey(d);
    weeklyActivity.push({
      date: key,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      attempts: countByDay.get(key) || 0,
    });
  }

  // Compute current & longest streak from unique sorted day keys
  const uniqueDays = [...countByDay.keys()].sort(); // ascending YYYY-MM-DD
  let longestStreakDays = 0;
  let running = 0;
  let prevTime = null;

  for (const key of uniqueDays) {
    const curTime = new Date(`${key}T00:00:00Z`).getTime();
    if (prevTime !== null && Math.round((curTime - prevTime) / 86400000) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreakDays) longestStreakDays = running;
    prevTime = curTime;
  }

  let currentStreakDays = 0;
  const todayKey = toDayKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = toDayKey(yesterday);

  if (countByDay.has(todayKey) || countByDay.has(yesterdayKey)) {
    let cursor = new Date(countByDay.has(todayKey) ? today : yesterday);
    while (countByDay.has(toDayKey(cursor))) {
      currentStreakDays += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
  }

  // Difficulty breakdown
  const diffStats = { Easy: [], Medium: [], Hard: [] };
  for (const att of validAttempts) {
    const d = att.quiz?.difficulty;
    if (d && diffStats[d]) diffStats[d].push(att.percentage);
  }
  const difficultyBreakdown = Object.entries(diffStats).map(([difficulty, vals]) => ({
    difficulty,
    attempts: vals.length,
    avgPercentage: vals.length > 0 ? Number((vals.reduce((s, v) => s + v, 0) / vals.length).toFixed(1)) : 0,
  }));

  return {
    streaks: {
      currentStreakDays,
      longestStreakDays,
      activeDaysTotal: uniqueDays.length,
      weeklyActivity,
    },
    difficultyBreakdown,
  };
};

// GET /api/attempts/my
const getMyAttempts = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find({ student: req.user._id })
      .populate({
        path: 'quiz',
        select: 'title subject category difficulty level course durationMinutes totalMarks',
        populate: { path: 'course', select: 'title slug iconKey accentColor' },
      })
      .sort({ submittedAt: -1 });

    const validAttempts = attempts.filter((a) => a.quiz !== null);
    const totalAttempts = validAttempts.length;
    const completedQuizIds = [...new Set(validAttempts.map((a) => a.quiz._id.toString()))];
    const averageScore =
      totalAttempts > 0
        ? Number((validAttempts.reduce((acc, a) => acc + a.percentage, 0) / totalAttempts).toFixed(1))
        : 0;
    const bestScore =
      totalAttempts > 0 ? Math.max(...validAttempts.map((a) => a.percentage)) : 0;
    const totalMarksEarned = validAttempts.reduce((acc, a) => acc + a.obtainedMarks, 0);

    // Subject progress breakdown
    const subjectMap = {};
    const courseSet = new Set((req.user.enrolledCourses || []).map((c) => c.toString()));
    for (const att of validAttempts) {
      if (att.quiz.course?._id) courseSet.add(att.quiz.course._id.toString());
      const subj = att.quiz.subject || 'General';
      if (!subjectMap[subj]) {
        subjectMap[subj] = { subject: subj, attempts: 0, totalPct: 0, avgPercentage: 0 };
      }
      subjectMap[subj].attempts += 1;
      subjectMap[subj].totalPct += att.percentage;
    }
    const subjectProgress = Object.values(subjectMap).map((item) => ({
      subject: item.subject,
      attempts: item.attempts,
      avgPercentage: Number((item.totalPct / item.attempts).toFixed(1)),
    }));

    const { streaks, difficultyBreakdown } = computeStreakAndAnalytics(validAttempts);

    const achievements = [
      {
        id: 'first_quiz',
        title: 'First Milestone',
        description: 'Complete your very first quiz',
        unlocked: totalAttempts >= 1,
        progressText: `${Math.min(1, totalAttempts)}/1 quiz`,
      },
      {
        id: 'perfect_score',
        title: 'Perfectionist',
        description: 'Score 100% on any quiz',
        unlocked: bestScore >= 100,
        progressText: bestScore >= 100 ? '100% achieved' : `Best: ${bestScore}%`,
      },
      {
        id: 'streak_2',
        title: 'Streak Builder',
        description: 'Practice on 2+ consecutive days',
        unlocked: streaks.longestStreakDays >= 2,
        progressText: `${Math.min(2, streaks.longestStreakDays)}/2 days`,
      },
      {
        id: 'consistent_3',
        title: 'Quiz Explorer',
        description: 'Complete 3 distinct quizzes',
        unlocked: completedQuizIds.length >= 3,
        progressText: `${Math.min(3, completedQuizIds.length)}/3 quizzes`,
      },
      {
        id: 'high_avg',
        title: 'Honor Roll',
        description: 'Maintain an 80%+ average score',
        unlocked: totalAttempts >= 1 && averageScore >= 80,
        progressText: `${averageScore}% avg`,
      },
      {
        id: 'polyglot',
        title: 'Polyglot Coder',
        description: 'Explore 2+ programming courses',
        unlocked: courseSet.size >= 2,
        progressText: `${Math.min(2, courseSet.size)}/2 courses`,
      },
    ];

    res.json({
      stats: {
        totalAttempts,
        completedQuizzesCount: completedQuizIds.length,
        averageScore,
        bestScore,
        totalMarksEarned,
      },
      completedQuizIds,
      subjectProgress,
      streaks,
      achievements,
      difficultyBreakdown,
      attempts: validAttempts,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/attempts/:id
const getAttemptById = async (req, res, next) => {
  try {
    const attempt = await QuizAttempt.findById(req.params.id)
      .populate('student', 'name email avatarColor')
      .populate('quiz');

    if (!attempt || !attempt.quiz) {
      return res.status(404).json({ message: 'Quiz attempt not found.' });
    }

    const isOwner = attempt.student._id.equals(req.user._id);
    const isQuizHost = attempt.quiz.host && attempt.quiz.host.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isQuizHost && !isAdmin) {
      return res.status(403).json({ message: 'You are not authorized to view this result.' });
    }

    const review = buildReviewPayload(attempt, attempt.quiz);

    res.json({
      attempt: {
        _id: attempt._id,
        student: attempt.student,
        quiz: {
          _id: attempt.quiz._id,
          title: attempt.quiz.title,
          description: attempt.quiz.description,
          subject: attempt.quiz.subject,
          category: attempt.quiz.category,
          difficulty: attempt.quiz.difficulty,
          durationMinutes: attempt.quiz.durationMinutes,
        },
        totalQuestions: attempt.totalQuestions,
        correctCount: attempt.correctCount,
        incorrectCount: attempt.incorrectCount,
        unansweredCount: attempt.unansweredCount,
        totalMarks: attempt.totalMarks,
        obtainedMarks: attempt.obtainedMarks,
        percentage: attempt.percentage,
        timeTakenSeconds: attempt.timeTakenSeconds,
        autoSubmitted: attempt.autoSubmitted,
        submittedAt: attempt.submittedAt,
        review,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/attempts/quiz/:quizId
const getAttemptsForQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }
    if (req.user.role !== 'admin' && !quiz.host.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not authorized to view attempts for this quiz.' });
    }

    const attempts = await QuizAttempt.find({ quiz: quiz._id })
      .populate('student', 'name email institution avatarColor')
      .sort({ obtainedMarks: -1, submittedAt: -1 });

    res.json({
      quiz: { _id: quiz._id, title: quiz.title, totalMarks: quiz.totalMarks },
      attempts,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  submitAttempt,
  getMyAttempts,
  getAttemptById,
  getAttemptsForQuiz,
};
