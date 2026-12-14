const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Course = require('../models/Course');
const QuizAttempt = require('../models/QuizAttempt');
const LiveSession = require('../models/LiveSession');
const ActivityLog = require('../models/ActivityLog');
const { logActivity } = require('../utilities/activityLogger');

// GET /api/admin/stats
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalHosts,
      totalAdmins,
      totalCourses,
      totalQuizzes,
      publishedQuizzes,
      totalAttempts,
      totalLiveSessions,
      recentActivities,
      recentAttempts,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'host' }),
      User.countDocuments({ role: 'admin' }),
      Course.countDocuments(),
      Quiz.countDocuments(),
      Quiz.countDocuments({ isPublished: true }),
      QuizAttempt.countDocuments(),
      LiveSession.countDocuments(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(15),
      QuizAttempt.find()
        .populate('student', 'name email')
        .populate('quiz', 'title subject')
        .sort({ submittedAt: -1 })
        .limit(10),
    ]);

    res.json({
      stats: {
        totalStudents,
        totalHosts,
        totalAdmins,
        totalUsers: totalStudents + totalHosts + totalAdmins,
        totalCourses,
        totalQuizzes,
        publishedQuizzes,
        totalAttempts,
        totalLiveSessions,
      },
      recentActivities,
      recentAttempts,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/users
const listUsers = async (req, res, next) => {
  try {
    const { role, q } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (q && String(q).trim()) {
      const regex = new RegExp(String(q).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { institution: regex }];
    }

    const [users, quizCounts, attemptCounts] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }),
      Quiz.aggregate([{ $group: { _id: '$host', count: { $sum: 1 } } }]),
      QuizAttempt.aggregate([{ $group: { _id: '$student', count: { $sum: 1 } } }]),
    ]);

    const quizCountMap = new Map(quizCounts.map((i) => [i._id.toString(), i.count]));
    const attemptCountMap = new Map(attemptCounts.map((i) => [i._id.toString(), i.count]));

    const enriched = users.map((u) => ({
      ...u.toSafeObject(),
      quizzesCreated: quizCountMap.get(u._id.toString()) || 0,
      quizzesAttempted: attemptCountMap.get(u._id.toString()) || 0,
    }));

    res.json({ users: enriched });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/users/:id
const updateUserByAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const { isActive, role } = req.body;

    if (user._id.equals(req.user._id)) {
      if (isActive === false) {
        return res.status(400).json({ message: 'You cannot deactivate your own admin account.' });
      }
      if (role && role !== 'admin') {
        return res.status(400).json({ message: 'You cannot demote your own admin role.' });
      }
    }

    if (typeof isActive === 'boolean') {
      user.isActive = isActive;
    }
    if (role && ['student', 'host', 'admin'].includes(role)) {
      user.role = role;
    }

    await user.save();

    await logActivity({
      actor: req.user,
      action: 'USER_UPDATED_BY_ADMIN',
      details: `Admin ${req.user.name} updated ${user.name} (role: ${user.role}, active: ${user.isActive})`,
    });

    res.json({ user: user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/users/:id
const deleteUserByAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user._id.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own admin account.' });
    }

    const deletedName = user.name;
    await QuizAttempt.deleteMany({ student: user._id });
    await user.deleteOne();

    await logActivity({
      actor: req.user,
      action: 'USER_DELETED_BY_ADMIN',
      details: `Admin ${req.user.name} removed user ${deletedName}`,
    });

    res.json({ message: 'User deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/quizzes
const listAllQuizzesAdmin = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find()
      .populate('host', 'name email role')
      .populate('course', 'title slug')
      .sort({ createdAt: -1 });
    res.json({ quizzes });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/results
const listAllResultsAdmin = async (req, res, next) => {
  try {
    const attempts = await QuizAttempt.find()
      .populate('student', 'name email institution avatarColor')
      .populate({
        path: 'quiz',
        select: 'title subject difficulty level totalMarks course',
        populate: { path: 'course', select: 'title' },
      })
      .sort({ submittedAt: -1 })
      .limit(100);

    const valid = attempts.filter((a) => a.quiz && a.student);
    const avgPercentage =
      valid.length > 0
        ? Number((valid.reduce((acc, a) => acc + a.percentage, 0) / valid.length).toFixed(1))
        : 0;

    res.json({
      summary: {
        totalResults: valid.length,
        averagePercentage: avgPercentage,
      },
      attempts: valid,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAdminStats,
  listUsers,
  updateUserByAdmin,
  deleteUserByAdmin,
  listAllQuizzesAdmin,
  listAllResultsAdmin,
};
