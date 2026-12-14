const { describe, it, mock } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const { generateToken, verifyToken } = require('../utilities/jwt');
const {
  isValidEmail,
  validateQuizPayload,
  validateCoursePayload,
  MAX_QUESTIONS_PER_QUIZ,
} = require('../utilities/validation');
const { protect, authorize } = require('../middleware/authMiddleware');
const { errorHandler } = require('../middleware/errorMiddleware');
const { register } = require('../controllers/authController');
const { submitAttempt, getMyAttempts } = require('../controllers/attemptController');
const { getQuizById, updateQuiz, deleteQuiz } = require('../controllers/quizController');
const { toggleLessonCompletion } = require('../controllers/courseController');

const createMockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

const makeSampleQuestion = (i = 1) => ({
  questionText: `Sample programming question #${i}?`,
  options: ['Option A', 'Option B', 'Option C', 'Option D'],
  correctOptionIndex: 1,
  marks: 2,
});

describe('Quizify Upgraded Platform Unit, Security & Controller Tests', () => {
  it('throws clear configuration error when MONGO_URI is missing', async () => {
    const prev = process.env.MONGO_URI;
    delete process.env.MONGO_URI;
    await assert.rejects(() => connectDB(), /MONGO_URI is not configured/);
    if (prev !== undefined) process.env.MONGO_URI = prev;
  });

  it('validates emails, courses, and enforces 1-20 question quiz limit', async () => {
    assert.equal(isValidEmail('student@quizify.edu'), true);
    assert.equal(isValidEmail('not-an-email'), false);
    assert.equal(MAX_QUESTIONS_PER_QUIZ, 20);

    // Course validation
    assert.ok(validateCoursePayload({ title: '', description: 'short' }).length > 0);
    assert.equal(
      validateCoursePayload({
        title: 'Python',
        description: 'Learn expressive Python programming across all levels.',
        iconKey: 'python',
      }).length,
      0
    );

    // 0 questions rejected
    const zeroErrors = validateQuizPayload({
      title: 'Java Basics',
      description: 'Core Java concepts',
      subject: 'Java',
      category: 'Programming',
      durationMinutes: 10,
      questions: [],
    });
    assert.ok(zeroErrors.some((e) => /At least 1 question/i.test(e)));

    // 20 questions accepted
    const twentyQs = Array.from({ length: 20 }, (_, i) => makeSampleQuestion(i + 1));
    const twentyErrors = validateQuizPayload({
      title: '20-Question Python Exam',
      description: 'Comprehensive Python practice test',
      subject: 'Python',
      category: 'Programming',
      difficulty: 'Medium',
      level: 'Intermediate',
      durationMinutes: 25,
      questions: twentyQs,
    });
    assert.equal(twentyErrors.length, 0);

    // 21 questions rejected by validator AND Mongoose schema
    const twentyOneQs = Array.from({ length: 21 }, (_, i) => makeSampleQuestion(i + 1));
    const overLimitErrors = validateQuizPayload({
      title: 'Too Many Questions',
      description: 'Exceeds max limit test',
      subject: 'C++',
      category: 'Programming',
      durationMinutes: 30,
      questions: twentyOneQs,
    });
    assert.ok(overLimitErrors.some((e) => /cannot exceed 20 questions/i.test(e)));

    const schemaOverLimit = new Quiz({
      title: 'Schema Limit Check',
      description: 'Ensures Mongoose enforces max 20 questions',
      subject: 'C',
      category: 'Programming',
      durationMinutes: 20,
      host: new mongoose.Types.ObjectId(),
      questions: twentyOneQs,
    });
    await assert.rejects(() => schemaOverLimit.validate(), /cannot exceed 20 questions/);
  });

  it('validates Course schema with Beginner, Intermediate, Advanced levels and topics', async () => {
    const course = new Course({
      title: 'C++',
      slug: 'cpp',
      description: 'Modern C++ programming, STL containers, templates, and RAII.',
      iconKey: 'cpp',
      topics: [
        {
          title: 'STL Containers',
          level: 'Intermediate',
          chapters: [{ title: 'std::vector & std::map', durationMinutes: 20 }],
        },
      ],
    });
    await course.validate();
    assert.equal(course.levels.length, 3);
    assert.equal(course.topics[0].level, 'Intermediate');
  });

  it('generates and verifies JWT tokens with user id and role', () => {
    const token = generateToken({ _id: '65f1a2b3c4d5e6f708091011', role: 'host' });
    const decoded = verifyToken(token);
    assert.equal(decoded.id, '65f1a2b3c4d5e6f708091011');
    assert.equal(decoded.role, 'host');
  });

  it('computes Quiz totalMarks and strips correct answers in toStudentView()', async () => {
    const quiz = new Quiz({
      title: 'Algorithms Test',
      description: 'Sorting and searching quiz',
      subject: 'CS',
      category: 'Algorithms',
      difficulty: 'Hard',
      level: 'Advanced',
      durationMinutes: 20,
      host: '65f1a2b3c4d5e6f708091011',
      questions: [
        {
          questionText: 'Binary search complexity?',
          options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
          correctOptionIndex: 1,
          marks: 3,
          explanation: 'Halves search range each step.',
        },
        {
          questionText: 'Merge sort worst case?',
          options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(1)'],
          correctOptionIndex: 1,
          marks: 4,
          explanation: 'Always divides evenly.',
        },
      ],
    });

    await quiz.validate();
    assert.equal(quiz.totalMarks, 7);

    const studentView = quiz.toStudentView();
    assert.equal(studentView.questions.length, 2);
    assert.equal(studentView.questions[0].correctOptionIndex, undefined);
    assert.equal(studentView.questions[0].explanation, undefined);
  });

  it('enforces strict role-based authorization (Student blocked from Host/Admin; Host blocked from Admin)', async () => {
    const user = new User({
      name: 'Test User',
      email: 'test@quizify.edu',
      password: 'plainPassword123',
      role: 'student',
    });
    assert.equal(user.toSafeObject().password, undefined);

    // Unauthenticated -> 401
    const unauthRes = createMockRes();
    await protect({ headers: {} }, unauthRes, () => {});
    assert.equal(unauthRes.statusCode, 401);

    // Student blocked from Host/Admin -> 403
    const studentHostRes = createMockRes();
    authorize('host', 'admin')({ user: { role: 'student' } }, studentHostRes, () => {});
    assert.equal(studentHostRes.statusCode, 403);

    // Student blocked from Admin -> 403
    const studentAdminRes = createMockRes();
    authorize('admin')({ user: { role: 'student' } }, studentAdminRes, () => {});
    assert.equal(studentAdminRes.statusCode, 403);

    // Host blocked from Admin -> 403
    const hostAdminRes = createMockRes();
    authorize('admin')({ user: { role: 'host' } }, hostAdminRes, () => {});
    assert.equal(hostAdminRes.statusCode, 403);

    // Admin allowed -> next() called
    let nextCalled = false;
    authorize('admin')({ user: { role: 'admin' } }, createMockRes(), () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, true);

    const dupRes = createMockRes();
    errorHandler({ code: 11000, keyValue: { email: 'a@b.com' } }, {}, dupRes, () => {});
    assert.equal(dupRes.statusCode, 409);
  });

  it('blocks public admin self-registration and forces student role', async () => {
    const findOneMock = mock.method(User, 'findOne', async () => null);
    const createMock = mock.method(User, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
      toSafeObject() {
        return { id: this._id, name: this.name, email: this.email, role: this.role };
      },
    }));

    try {
      const req = {
        body: {
          name: 'Sneaky User',
          email: 'sneaky@quizify.edu',
          password: 'password123',
          role: 'admin',
        },
      };
      const res = createMockRes();
      await register(req, res, (err) => {
        throw err;
      });
      assert.equal(res.statusCode, 201);
      assert.equal(res.body.user.role, 'student');
      assert.ok(res.body.token);
    } finally {
      findOneMock.mock.restore();
      createMock.mock.restore();
    }
  });

  it('prevents students from tampering with scores and calculates scores strictly on backend', async () => {
    const hostId = new mongoose.Types.ObjectId();
    const studentId = new mongoose.Types.ObjectId();
    const quizDoc = new Quiz({
      title: 'Java Security Quiz',
      description: 'Testing answer hiding and server grading',
      subject: 'Java',
      category: 'Programming',
      difficulty: 'Medium',
      level: 'Beginner',
      durationMinutes: 10,
      host: hostId,
      isPublished: true,
      questions: [
        {
          questionText: 'Where should scores be computed?',
          options: ['Client state', 'URL query', 'Backend server', 'LocalStorage'],
          correctOptionIndex: 2,
          marks: 4,
          explanation: 'Server-side grading prevents tampering.',
        },
        {
          questionText: 'Which keyword prevents reassignment in Java?',
          options: ['var', 'final', 'const', 'static'],
          correctOptionIndex: 1,
          marks: 6,
          explanation: 'final prevents reassignment.',
        },
      ],
    });
    await quizDoc.validate();

    const findByIdQuizMock = mock.method(Quiz, 'findById', () => ({
      populate: () => ({
        populate: async () => quizDoc,
      }),
    }));
    try {
      const studentReq = {
        params: { id: quizDoc._id.toString() },
        query: { mode: 'manage' },
        user: { _id: studentId, role: 'student' },
      };
      const studentRes = createMockRes();
      await getQuizById(studentReq, studentRes, (err) => {
        throw err;
      });
      assert.equal(studentRes.statusCode, 200);
      assert.equal(studentRes.body.quiz.questions[0].correctOptionIndex, undefined);
    } finally {
      findByIdQuizMock.mock.restore();
    }

    const findQuizForSubmit = mock.method(Quiz, 'findById', async () => quizDoc);
    const updateQuizCount = mock.method(Quiz, 'findByIdAndUpdate', async () => quizDoc);
    const createAttemptMock = mock.method(QuizAttempt, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
      toObject() {
        return this;
      },
    }));

    try {
      // Even if client tries passing forged obtainedMarks/percentage, backend ignores it
      const submitReq = {
        user: { _id: studentId, name: 'Test Student', role: 'student' },
        body: {
          quizId: quizDoc._id.toString(),
          obtainedMarks: 999,
          percentage: 100,
          answers: [
            { questionId: quizDoc.questions[0]._id.toString(), selectedOptionIndex: 2 }, // right (4)
            { questionId: quizDoc.questions[1]._id.toString(), selectedOptionIndex: 0 }, // wrong (0)
          ],
          timeTakenSeconds: 75,
        },
      };
      const submitRes = createMockRes();
      await submitAttempt(submitReq, submitRes, (err) => {
        throw err;
      });

      assert.equal(submitRes.statusCode, 201);
      assert.equal(submitRes.body.attempt.obtainedMarks, 4);
      assert.equal(submitRes.body.attempt.totalMarks, 10);
      assert.equal(submitRes.body.attempt.percentage, 40);
      assert.equal(submitRes.body.attempt.correctCount, 1);
      assert.equal(submitRes.body.attempt.incorrectCount, 1);
    } finally {
      findQuizForSubmit.mock.restore();
      updateQuizCount.mock.restore();
      createAttemptMock.mock.restore();
    }
  });

  it('computes real streaks, weeklyActivity, achievements, and difficulty breakdown in getMyAttempts', async () => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    const c1 = new mongoose.Types.ObjectId();
    const c2 = new mongoose.Types.ObjectId();

    const fakeAttempts = [
      {
        _id: new mongoose.Types.ObjectId(),
        obtainedMarks: 6,
        totalMarks: 6,
        percentage: 100,
        submittedAt: new Date(now),
        quiz: { _id: new mongoose.Types.ObjectId(), title: 'Java Quiz', subject: 'Java', difficulty: 'Easy', course: { _id: c1, title: 'Java' } },
      },
      {
        _id: new mongoose.Types.ObjectId(),
        obtainedMarks: 4,
        totalMarks: 6,
        percentage: 66.7,
        submittedAt: new Date(now - dayMs),
        quiz: { _id: new mongoose.Types.ObjectId(), title: 'Python Quiz', subject: 'Python', difficulty: 'Medium', course: { _id: c2, title: 'Python' } },
      },
    ];

    const findAttemptsMock = mock.method(QuizAttempt, 'find', () => ({
      populate: () => ({
        sort: async () => fakeAttempts,
      }),
    }));

    try {
      const req = { user: { _id: new mongoose.Types.ObjectId(), enrolledCourses: [c1, c2] } };
      const res = createMockRes();
      await getMyAttempts(req, res, (err) => {
        throw err;
      });

      assert.equal(res.statusCode, 200);
      assert.equal(res.body.streaks.currentStreakDays, 2);
      assert.equal(res.body.streaks.longestStreakDays, 2);
      assert.equal(res.body.streaks.weeklyActivity.length, 7);
      const perfectionist = res.body.achievements.find((a) => a.id === 'perfect_score');
      const streakAch = res.body.achievements.find((a) => a.id === 'streak_2');
      assert.equal(perfectionist.unlocked, true);
      assert.equal(streakAch.unlocked, true);
    } finally {
      findAttemptsMock.mock.restore();
    }
  });

  it('prevents a host from modifying or deleting another host quiz (ownership check)', async () => {
    const ownerHostId = new mongoose.Types.ObjectId();
    const otherHostId = new mongoose.Types.ObjectId();
    const quizDoc = new Quiz({
      title: 'Owner Quiz',
      description: 'Owned by Host A',
      subject: 'Python',
      category: 'Programming',
      durationMinutes: 10,
      host: ownerHostId,
      questions: [makeSampleQuestion(1)],
    });

    const findQuizMock = mock.method(Quiz, 'findById', async () => quizDoc);
    try {
      const editRes = createMockRes();
      await updateQuiz(
        { params: { id: quizDoc._id.toString() }, user: { _id: otherHostId, role: 'host' }, body: {} },
        editRes,
        (err) => {
          throw err;
        }
      );
      assert.equal(editRes.statusCode, 403);
      assert.match(editRes.body.message, /not authorized/i);

      const delRes = createMockRes();
      await deleteQuiz(
        { params: { id: quizDoc._id.toString() }, user: { _id: otherHostId, role: 'host' } },
        delRes,
        (err) => {
          throw err;
        }
      );
      assert.equal(delRes.statusCode, 403);
      assert.match(delRes.body.message, /not authorized/i);
    } finally {
      findQuizMock.mock.restore();
    }
  });

  it('toggles completed and pending lessons on a course for a student', async () => {
    const courseId = new mongoose.Types.ObjectId();
    const chapterId = new mongoose.Types.ObjectId();
    const studentId = new mongoose.Types.ObjectId();

    const courseDoc = {
      _id: courseId,
      topics: [{ chapters: [{ _id: chapterId, title: 'Pointers Intro' }] }],
    };
    const userDoc = {
      _id: studentId,
      enrolledCourses: [],
      completedLessons: [],
      async save() {
        return this;
      },
    };

    const findCourseMock = mock.method(Course, 'findById', async () => courseDoc);
    const findUserMock = mock.method(User, 'findById', async () => userDoc);

    try {
      // First toggle -> mark completed
      const res1 = createMockRes();
      await toggleLessonCompletion(
        { params: { id: courseId.toString(), chapterId: chapterId.toString() }, user: { _id: studentId } },
        res1,
        (err) => {
          throw err;
        }
      );
      assert.equal(res1.statusCode, 200);
      assert.equal(res1.body.completed, true);
      assert.equal(userDoc.completedLessons.length, 1);

      // Second toggle -> mark pending
      const res2 = createMockRes();
      await toggleLessonCompletion(
        { params: { id: courseId.toString(), chapterId: chapterId.toString() }, user: { _id: studentId } },
        res2,
        (err) => {
          throw err;
        }
      );
      assert.equal(res2.statusCode, 200);
      assert.equal(res2.body.completed, false);
      assert.equal(userDoc.completedLessons.length, 0);
    } finally {
      findCourseMock.mock.restore();
      findUserMock.mock.restore();
    }
  });

  it('serves /api/health and returns 404 JSON on unknown routes', async () => {
    const healthRes = await request(app).get('/api/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.body.status, 'ok');

    const notFoundRes = await request(app).get('/api/nonexistent-endpoint');
    assert.equal(notFoundRes.status, 404);
    assert.match(notFoundRes.body.message, /Route not found/);
  });
});
