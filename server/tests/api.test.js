const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { Server } = require('socket.io');
const { io: Client } = require('socket.io-client');

const app = require('../app');
const User = require('../models/User');
const { setupLiveSocket } = require('../utilities/liveSocketHandler');

let mongoServer;
let httpServer;
let serverUrl;

describe('Quizify Full MERN API & Live Socket Integration Tests', () => {
  let studentToken;
  let hostToken;
  let adminToken;
  let createdQuizId;
  let questionIds = [];
  let attemptId;
  let livePin;

  before(async () => {
    if (process.env.TEST_MONGO_URI) {
      await mongoose.connect(process.env.TEST_MONGO_URI);
    } else {
      mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
    }

    httpServer = http.createServer(app);
    const io = new Server(httpServer);
    setupLiveSocket(io);

    await new Promise((resolve) => {
      httpServer.listen(0, () => {
        const { port } = httpServer.address();
        serverUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    // Seed an admin account directly in DB
    await User.create({
      name: 'Admin User',
      email: 'admin@test.edu',
      password: 'password123',
      role: 'admin',
    });
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('registers student and host accounts, prevents public admin registration, and logs in admin', async () => {
    const stuRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Student',
      email: 'alice@test.edu',
      password: 'password123',
      role: 'admin', // Should be forced to student
      institution: 'CS Dept',
    });
    assert.equal(stuRes.status, 201);
    assert.equal(stuRes.body.user.role, 'student');
    studentToken = stuRes.body.token;

    const hostRes = await request(app).post('/api/auth/register').send({
      name: 'Prof. Bob',
      email: 'bob@test.edu',
      password: 'password123',
      role: 'host',
    });
    assert.equal(hostRes.status, 201);
    assert.equal(hostRes.body.user.role, 'host');
    hostToken = hostRes.body.token;

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@test.edu',
      password: 'password123',
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.body.user.role, 'admin');
    adminToken = adminLogin.body.token;
  });

  it('allows host to create a quiz and never leaks correct answers to students', async () => {
    const createRes = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({
        title: 'Node.js & Express Mastery',
        description: 'Backend API fundamentals assessment',
        subject: 'Web Development',
        category: 'Backend',
        difficulty: 'Medium',
        durationMinutes: 15,
        questions: [
          {
            questionText: 'Which middleware parses incoming JSON payloads in Express 4?',
            options: ['express.static()', 'express.json()', 'express.router()', 'express.text()'],
            correctOptionIndex: 1,
            marks: 5,
            explanation: 'express.json() parses JSON request bodies.',
          },
          {
            questionText: 'Which HTTP status code represents Unauthorized?',
            options: ['400', '401', '404', '500'],
            correctOptionIndex: 1,
            marks: 5,
            explanation: '401 means authentication is required or failed.',
          },
        ],
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.quiz.totalMarks, 10);
    createdQuizId = createRes.body.quiz._id;

    // Student fetches quiz -> must NOT receive correctOptionIndex
    const studentView = await request(app)
      .get(`/api/quizzes/${createdQuizId}`)
      .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(studentView.status, 200);
    assert.equal(studentView.body.quiz.questions.length, 2);
    assert.equal(studentView.body.quiz.questions[0].correctOptionIndex, undefined);
    assert.equal(studentView.body.quiz.questions[0].explanation, undefined);
    questionIds = studentView.body.quiz.questions.map((q) => q._id);

    // Student cannot create or delete quizzes
    const forbiddenCreate = await request(app)
      .post('/api/quizzes')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ title: 'Fail' });
    assert.equal(forbiddenCreate.status, 403);
  });

  it('evaluates student quiz submission securely on backend and populates leaderboard', async () => {
    const submitRes = await request(app)
      .post('/api/attempts/submit')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        quizId: createdQuizId,
        answers: [
          { questionId: questionIds[0], selectedOptionIndex: 1 }, // correct (5 marks)
          { questionId: questionIds[1], selectedOptionIndex: 0 }, // incorrect (0 marks)
        ],
        timeTakenSeconds: 45,
      });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.attempt.obtainedMarks, 5);
    assert.equal(submitRes.body.attempt.totalMarks, 10);
    assert.equal(submitRes.body.attempt.percentage, 50);
    assert.equal(submitRes.body.attempt.correctCount, 1);
    assert.equal(submitRes.body.attempt.incorrectCount, 1);
    attemptId = submitRes.body.attempt._id;

    // Student reviews attempt -> now correctOptionIndex is included
    const reviewRes = await request(app)
      .get(`/api/attempts/${attemptId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(reviewRes.status, 200);
    assert.equal(reviewRes.body.attempt.review[0].correctOptionIndex, 1);

    // Leaderboard includes Alice Student
    const lbRes = await request(app).get('/api/leaderboard');
    assert.equal(lbRes.status, 200);
    assert.equal(lbRes.body.leaderboard.length, 1);
    assert.equal(lbRes.body.leaderboard[0].name, 'Alice Student');
    assert.equal(lbRes.body.leaderboard[0].totalMarks, 5);
  });

  it('serves admin stats and user management endpoints', async () => {
    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalStudents, 1);
    assert.equal(statsRes.body.stats.totalHosts, 1);
    assert.equal(statsRes.body.stats.totalQuizzes, 1);
    assert.equal(statsRes.body.stats.totalAttempts, 1);
  });

  it('runs a real-time Socket.IO live quiz session from PIN creation to final leaderboard', async () => {
    const liveRes = await request(app)
      .post('/api/live/create')
      .set('Authorization', `Bearer ${hostToken}`)
      .send({ quizId: createdQuizId, questionDurationSeconds: 10 });

    assert.equal(liveRes.status, 201);
    livePin = liveRes.body.session.pin;
    assert.equal(livePin.length, 6);

    const hostSocket = Client(serverUrl);
    const studentSocket = Client(serverUrl);

    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Live quiz socket flow timed out')), 8000);
      let participantId;

      hostSocket.on('connect', () => {
        hostSocket.emit('host:join', { pin: livePin, token: hostToken });
      });

      hostSocket.on('live:host_state', () => {
        studentSocket.emit('student:join', { pin: livePin, name: 'Alice Live' });
      });

      studentSocket.on('live:joined', (data) => {
        participantId = data.participantId;
        hostSocket.emit('host:start', { pin: livePin, token: hostToken });
      });

      studentSocket.on('live:question', (q) => {
        assert.equal(q.correctOptionIndex, undefined);
        studentSocket.emit('student:submit_answer', {
          pin: livePin,
          participantId,
          questionIndex: q.questionIndex,
          selectedOptionIndex: 1, // correct!
        });
      });

      studentSocket.on('live:answer_ack', () => {
        hostSocket.emit('host:finish', { pin: livePin, token: hostToken });
      });

      studentSocket.on('live:finished', (data) => {
        clearTimeout(timeout);
        assert.equal(data.leaderboard.length, 1);
        assert.equal(data.leaderboard[0].name, 'Alice Live');
        assert.equal(data.leaderboard[0].score, 500);
        resolve();
      });
    });

    hostSocket.disconnect();
    studentSocket.disconnect();
  });
});
