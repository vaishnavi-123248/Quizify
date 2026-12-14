const mongoose = require('mongoose');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const User = require('../models/User');
const { validateCoursePayload } = require('../utilities/validation');
const { logActivity } = require('../utilities/activityLogger');

const buildSlug = (title) =>
  String(title)
    .trim()
    .toLowerCase()
    .replace(/\+\+/g, 'pp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'course';

// Compute real per-course progress for a logged-in student
const computeStudentCourseStats = async (user, courses) => {
  const courseIds = courses.map((c) => c._id);
  const quizzes = await Quiz.find({ course: { $in: courseIds }, isPublished: true }).select('_id course level totalMarks');
  const quizIds = quizzes.map((q) => q._id);

  let attempts = [];
  if (user && quizIds.length > 0) {
    attempts = await QuizAttempt.find({ student: user._id, quiz: { $in: quizIds } }).select('quiz percentage obtainedMarks totalMarks');
  }

  const enrolledSet = new Set((user?.enrolledCourses || []).map((id) => id.toString()));
  const completedLessonSet = new Set(
    (user?.completedLessons || []).map((item) => `${item.course?.toString()}:${item.chapterId?.toString()}`)
  );

  const attemptsByQuiz = new Map();
  for (const att of attempts) {
    const qId = att.quiz.toString();
    const existing = attemptsByQuiz.get(qId);
    if (!existing || att.percentage > existing.percentage) {
      attemptsByQuiz.set(qId, att);
    }
  }

  const quizzesByCourse = new Map();
  for (const q of quizzes) {
    const cId = q.course.toString();
    if (!quizzesByCourse.has(cId)) quizzesByCourse.set(cId, []);
    quizzesByCourse.get(cId).push(q);
  }

  return courses.map((course) => {
    const cObj = course.toObject();
    const cIdStr = course._id.toString();
    const cQuizzes = quizzesByCourse.get(cIdStr) || [];
    const completedQuizzes = cQuizzes.filter((q) => attemptsByQuiz.has(q._id.toString()));
    const totalQuizzesCount = cQuizzes.length;
    const completedQuizzesCount = completedQuizzes.length;

    const allChapters = (cObj.topics || []).flatMap((t) => t.chapters || []);
    const totalLessonsCount = allChapters.length;
    const completedChapterIds = allChapters
      .filter((ch) => completedLessonSet.has(`${cIdStr}:${ch._id.toString()}`))
      .map((ch) => ch._id.toString());
    const completedLessonsCount = completedChapterIds.length;
    const pendingLessonsCount = Math.max(0, totalLessonsCount - completedLessonsCount);

    const totalUnits = totalQuizzesCount + totalLessonsCount;
    const completedUnits = completedQuizzesCount + completedLessonsCount;
    const progressPercentage = totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

    const avgScore =
      completedQuizzesCount > 0
        ? Number(
            (
              completedQuizzes.reduce((sum, q) => sum + attemptsByQuiz.get(q._id.toString()).percentage, 0) /
              completedQuizzesCount
            ).toFixed(1)
          )
        : 0;

    return {
      ...cObj,
      topicCount: cObj.topics?.length || 0,
      quizCount: totalQuizzesCount,
      lessonCount: totalLessonsCount,
      enrolled: enrolledSet.has(cIdStr),
      progress: {
        totalQuizzesCount,
        completedQuizzesCount,
        totalLessonsCount,
        completedLessonsCount,
        pendingLessonsCount,
        completedChapterIds,
        progressPercentage,
        averageScore: avgScore,
        completedQuizIds: completedQuizzes.map((q) => q._id.toString()),
      },
    };
  });
};

// GET /api/courses
const listCourses = async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true' && req.user?.role === 'admin';
    const filter = showAll ? {} : { isPublished: true };
    const courses = await Course.find(filter).sort({ createdAt: 1 });
    const enriched = await computeStudentCourseStats(req.user, courses);
    res.json({ courses: enriched });
  } catch (err) {
    next(err);
  }
};

// GET /api/courses/:id (supports ObjectId or slug)
const getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id.toLowerCase() };
    const course = await Course.findOne(query);

    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    if (!course.isPublished && req.user?.role !== 'admin') {
      return res.status(404).json({ message: 'Course is not published.' });
    }

    const [enrichedCourse] = await computeStudentCourseStats(req.user, [course]);
    const quizzes = await Quiz.find({ course: course._id, isPublished: true })
      .populate('host', 'name institution')
      .sort({ level: 1, createdAt: 1 });

    res.json({
      course: enrichedCourse,
      quizzes: quizzes.map((q) => q.toStudentView()),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:id/enroll
const toggleCourseEnrollment = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course || !course.isPublished) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const user = await User.findById(req.user._id);
    const alreadyEnrolled = user.enrolledCourses.some((cid) => cid.equals(course._id));

    if (alreadyEnrolled && req.body?.action === 'unenroll') {
      user.enrolledCourses = user.enrolledCourses.filter((cid) => !cid.equals(course._id));
    } else if (!alreadyEnrolled) {
      user.enrolledCourses.push(course._id);
    }

    await user.save();

    res.json({
      enrolled: !alreadyEnrolled || req.body?.action !== 'unenroll',
      enrolledCourses: user.enrolledCourses,
      message: alreadyEnrolled && req.body?.action === 'unenroll'
        ? `Removed ${course.title} from My Courses.`
        : `Enrolled in ${course.title}!`,
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses (Admin)
const createCourse = async (req, res, next) => {
  try {
    const errors = validateCoursePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const { title, description, iconKey, accentColor, levels, topics, isPublished } = req.body;
    const slug = buildSlug(req.body.slug || title);

    const existing = await Course.findOne({ $or: [{ title: title.trim() }, { slug }] });
    if (existing) {
      return res.status(409).json({ message: 'A course with that title or slug already exists.' });
    }

    const course = await Course.create({
      title: String(title).trim(),
      slug,
      description: String(description).trim(),
      iconKey: iconKey || 'code',
      accentColor: accentColor || '#6d28d9',
      ...(Array.isArray(levels) && levels.length > 0 ? { levels } : {}),
      ...(Array.isArray(topics) ? { topics } : {}),
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      createdBy: req.user._id,
    });

    await logActivity({
      actor: req.user,
      action: 'COURSE_CREATED',
      details: `Admin ${req.user.name} created course "${course.title}"`,
    });

    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
};

// PUT /api/courses/:id (Admin)
const updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const errors = validateCoursePayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const { title, description, iconKey, accentColor, levels, topics, isPublished } = req.body;
    course.title = String(title).trim();
    course.description = String(description).trim();
    if (iconKey) course.iconKey = iconKey;
    if (accentColor) course.accentColor = accentColor;
    if (Array.isArray(levels) && levels.length > 0) course.levels = levels;
    if (Array.isArray(topics)) course.topics = topics;
    if (typeof isPublished === 'boolean') course.isPublished = isPublished;

    await course.save();

    await logActivity({
      actor: req.user,
      action: 'COURSE_UPDATED',
      details: `Admin ${req.user.name} updated course "${course.title}"`,
    });

    res.json({ course });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/courses/:id (Admin)
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const title = course.title;
    await Quiz.updateMany({ course: course._id }, { $set: { course: null } });
    await User.updateMany({}, { $pull: { enrolledCourses: course._id } });
    await course.deleteOne();

    await logActivity({
      actor: req.user,
      action: 'COURSE_DELETED',
      details: `Admin ${req.user.name} deleted course "${title}"`,
    });

    res.json({ message: 'Course deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:id/topics (Admin)
const addCourseTopic = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const { title, level = 'Beginner', summary = '', chapters = [] } = req.body;
    if (!title || String(title).trim().length < 2) {
      return res.status(400).json({ message: 'Topic title must be at least 2 characters.' });
    }

    course.topics.push({
      title: String(title).trim(),
      level: ['Beginner', 'Intermediate', 'Advanced'].includes(level) ? level : 'Beginner',
      order: course.topics.length + 1,
      summary: String(summary).trim(),
      chapters: Array.isArray(chapters)
        ? chapters
            .filter((ch) => ch && String(ch.title || '').trim())
            .map((ch) => ({
              title: String(ch.title).trim(),
              contentSummary: String(ch.contentSummary || '').trim(),
              durationMinutes: Math.max(1, Number(ch.durationMinutes) || 15),
            }))
        : [],
    });

    await course.save();
    res.status(201).json({ course });
  } catch (err) {
    next(err);
  }
};

// PUT /api/courses/:id/topics/:topicId (Admin)
const updateCourseTopic = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    const topic = course.topics.id(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }

    const { title, level, summary, chapters } = req.body;
    if (title !== undefined) {
      if (String(title).trim().length < 2) {
        return res.status(400).json({ message: 'Topic title must be at least 2 characters.' });
      }
      topic.title = String(title).trim();
    }
    if (level && ['Beginner', 'Intermediate', 'Advanced'].includes(level)) {
      topic.level = level;
    }
    if (summary !== undefined) topic.summary = String(summary).trim();
    if (Array.isArray(chapters)) {
      topic.chapters = chapters
        .filter((ch) => ch && String(ch.title || '').trim())
        .map((ch) => ({
          ...(ch._id ? { _id: ch._id } : {}),
          title: String(ch.title).trim(),
          contentSummary: String(ch.contentSummary || '').trim(),
          durationMinutes: Math.max(1, Number(ch.durationMinutes) || 15),
        }));
    }

    await course.save();
    res.json({ course });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/courses/:id/topics/:topicId (Admin)
const deleteCourseTopic = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    const topic = course.topics.id(req.params.topicId);
    if (!topic) {
      return res.status(404).json({ message: 'Topic not found.' });
    }
    topic.deleteOne();
    await course.save();
    res.json({ course });
  } catch (err) {
    next(err);
  }
};

// POST /api/courses/:id/chapters/:chapterId/toggle
const toggleLessonCompletion = async (req, res, next) => {
  try {
    const { id, chapterId } = req.params;
    const course = await Course.findById(id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const chapterExists = (course.topics || []).some((t) =>
      (t.chapters || []).some((ch) => ch._id.toString() === chapterId)
    );
    if (!chapterExists) {
      return res.status(404).json({ message: 'Lesson chapter not found in this course.' });
    }

    const user = await User.findById(req.user._id);
    const existingIdx = (user.completedLessons || []).findIndex(
      (item) => item.course.toString() === course._id.toString() && item.chapterId.toString() === chapterId
    );

    let completed;
    if (existingIdx >= 0) {
      user.completedLessons.splice(existingIdx, 1);
      completed = false;
    } else {
      user.completedLessons.push({ course: course._id, chapterId });
      if (!user.enrolledCourses.some((cid) => cid.equals(course._id))) {
        user.enrolledCourses.push(course._id);
      }
      completed = true;
    }

    await user.save();
    res.json({ completed, chapterId });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listCourses,
  getCourseById,
  toggleCourseEnrollment,
  toggleLessonCompletion,
  createCourse,
  updateCourse,
  deleteCourse,
  addCourseTopic,
  updateCourseTopic,
  deleteCourseTopic,
};
