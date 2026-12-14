const mongoose = require('mongoose');
const QuizAttempt = require('../models/QuizAttempt');
const Quiz = require('../models/Quiz');

// GET /api/leaderboard?quizId=...
const getLeaderboard = async (req, res, next) => {
  try {
    const { quizId } = req.query;

    if (quizId && mongoose.Types.ObjectId.isValid(quizId)) {
      // Per-quiz leaderboard: best attempt per student sorted by obtainedMarks desc, timeTakenSeconds asc
      const pipeline = [
        { $match: { quiz: new mongoose.Types.ObjectId(quizId) } },
        { $sort: { obtainedMarks: -1, percentage: -1, timeTakenSeconds: 1, submittedAt: 1 } },
        {
          $group: {
            _id: '$student',
            bestMarks: { $first: '$obtainedMarks' },
            totalMarks: { $first: '$totalMarks' },
            bestPercentage: { $first: '$percentage' },
            timeTakenSeconds: { $first: '$timeTakenSeconds' },
            attemptsCount: { $sum: 1 },
            submittedAt: { $first: '$submittedAt' },
          },
        },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'student',
          },
        },
        { $unwind: '$student' },
        { $match: { 'student.isActive': true } },
        { $sort: { bestMarks: -1, bestPercentage: -1, timeTakenSeconds: 1 } },
        { $limit: 50 },
        {
          $project: {
            _id: 0,
            studentId: '$_id',
            name: '$student.name',
            institution: '$student.institution',
            avatarColor: '$student.avatarColor',
            totalMarks: '$bestMarks',
            maxPossibleMarks: '$totalMarks',
            averagePercentage: '$bestPercentage',
            quizzesAttempted: '$attemptsCount',
            timeTakenSeconds: '$timeTakenSeconds',
          },
        },
      ];

      const entries = await QuizAttempt.aggregate(pipeline);
      const leaderboard = entries.map((entry, idx) => ({ rank: idx + 1, ...entry }));
      return res.json({ mode: 'quiz', leaderboard });
    }

    // Global leaderboard across all quizzes
    const pipeline = [
      {
        $group: {
          _id: '$student',
          totalMarks: { $sum: '$obtainedMarks' },
          totalPossibleMarks: { $sum: '$totalMarks' },
          averagePercentage: { $avg: '$percentage' },
          quizzesAttempted: { $sum: 1 },
          bestPercentage: { $max: '$percentage' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      { $match: { 'student.isActive': true } },
      { $sort: { totalMarks: -1, averagePercentage: -1, quizzesAttempted: -1 } },
      { $limit: 50 },
      {
        $project: {
          _id: 0,
          studentId: '$_id',
          name: '$student.name',
          institution: '$student.institution',
          avatarColor: '$student.avatarColor',
          totalMarks: 1,
          totalPossibleMarks: 1,
          averagePercentage: { $round: ['$averagePercentage', 1] },
          bestPercentage: { $round: ['$bestPercentage', 1] },
          quizzesAttempted: 1,
        },
      },
    ];

    const [entries, quizzes] = await Promise.all([
      QuizAttempt.aggregate(pipeline),
      Quiz.find({ isPublished: true }).select('title subject').sort({ title: 1 }),
    ]);

    const leaderboard = entries.map((entry, idx) => ({ rank: idx + 1, ...entry }));
    res.json({ mode: 'global', leaderboard, quizzes });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaderboard };
