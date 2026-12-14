const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Chapter title is required'],
      trim: true,
    },
    contentSummary: {
      type: String,
      trim: true,
      default: '',
    },
    durationMinutes: {
      type: Number,
      min: 1,
      default: 15,
    },
  },
  { _id: true }
);

const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner',
    },
    order: {
      type: Number,
      default: 1,
    },
    summary: {
      type: String,
      trim: true,
      default: '',
    },
    chapters: {
      type: [chapterSchema],
      default: [],
    },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      unique: true,
      minlength: [1, 'Course title is required'],
      maxlength: [80, 'Course title cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
      maxlength: [800, 'Description cannot exceed 800 characters'],
    },
    iconKey: {
      type: String,
      enum: ['java', 'python', 'c', 'cpp', 'code'],
      default: 'code',
    },
    accentColor: {
      type: String,
      default: '#6d28d9',
    },
    levels: {
      type: [
        {
          name: {
            type: String,
            enum: ['Beginner', 'Intermediate', 'Advanced'],
            required: true,
          },
          summary: {
            type: String,
            trim: true,
            default: '',
          },
        },
      ],
      default: [
        { name: 'Beginner', summary: 'Core syntax, variables, control flow, and fundamentals.' },
        { name: 'Intermediate', summary: 'Functions, data structures, OOP, and error handling.' },
        { name: 'Advanced', summary: 'Concurrency, memory/performance optimization, and design patterns.' },
      ],
    },
    topics: {
      type: [topicSchema],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

module.exports = mongoose.model('Course', courseSchema);
