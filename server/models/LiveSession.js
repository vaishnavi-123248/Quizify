const mongoose = require('mongoose');

const liveParticipantAnswerSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true },
    selectedOptionIndex: { type: Number, default: null },
    isCorrect: { type: Boolean, required: true },
    points: { type: Number, default: 0 },
  },
  { _id: false }
);

const liveParticipantSchema = new mongoose.Schema(
  {
    socketId: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true, trim: true },
    score: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    answers: { type: [liveParticipantAnswerSchema], default: [] },
  },
  { _id: true }
);

const liveSessionSchema = new mongoose.Schema(
  {
    pin: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['waiting', 'active', 'question_result', 'finished'],
      default: 'waiting',
    },
    currentQuestionIndex: {
      type: Number,
      default: -1,
    },
    questionDurationSeconds: {
      type: Number,
      default: 20,
      min: 5,
      max: 120,
    },
    participants: {
      type: [liveParticipantSchema],
      default: [],
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('LiveSession', liveSessionSchema);
