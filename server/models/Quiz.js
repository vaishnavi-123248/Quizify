const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
      minlength: [3, 'Question text must be at least 3 characters'],
    },
    options: {
      type: [String],
      required: [true, 'Four answer options are required'],
      validate: {
        validator(arr) {
          return (
            Array.isArray(arr) &&
            arr.length === 4 &&
            arr.every((opt) => typeof opt === 'string' && opt.trim().length > 0)
          );
        },
        message: 'Each question must have exactly 4 non-empty options',
      },
    },
    correctOptionIndex: {
      type: Number,
      required: [true, 'Correct option index is required'],
      min: [0, 'Correct option index must be between 0 and 3'],
      max: [3, 'Correct option index must be between 0 and 3'],
    },
    marks: {
      type: Number,
      required: [true, 'Question marks are required'],
      min: [1, 'Marks must be at least 1'],
      max: [100, 'Marks cannot exceed 100'],
      default: 1,
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: true }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Quiz description is required'],
      trim: true,
      maxlength: [600, 'Description cannot exceed 600 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    topicTitle: {
      type: String,
      trim: true,
      default: '',
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Quiz duration is required'],
      min: [1, 'Duration must be at least 1 minute'],
      max: [180, 'Duration cannot exceed 180 minutes'],
    },
    questions: {
      type: [questionSchema],
      validate: [
        {
          validator(arr) {
            return Array.isArray(arr) && arr.length >= 1;
          },
          message: 'A quiz must contain at least 1 question',
        },
        {
          validator(arr) {
            return Array.isArray(arr) && arr.length <= 20;
          },
          message: 'A quiz cannot exceed 20 questions',
        },
      ],
    },
    totalMarks: {
      type: Number,
      default: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    attemptCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

quizSchema.virtual('questionCount').get(function getQuestionCount() {
  return Array.isArray(this.questions) ? this.questions.length : 0;
});

quizSchema.pre('validate', function computeTotalMarks(next) {
  if (Array.isArray(this.questions)) {
    this.totalMarks = this.questions.reduce((sum, q) => sum + (Number(q.marks) || 1), 0);
  }
  next();
});

// Returns a student-safe representation without correctOptionIndex or explanation
quizSchema.methods.toStudentView = function toStudentView() {
  const obj = this.toObject();
  obj.questions = obj.questions.map((q) => ({
    _id: q._id,
    questionText: q.questionText,
    options: q.options,
    marks: q.marks,
  }));
  return obj;
};

module.exports = mongoose.model('Quiz', quizSchema);
