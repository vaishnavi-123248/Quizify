const isValidEmail = (email) => typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());

const MAX_QUESTIONS_PER_QUIZ = 20;
const MIN_QUESTIONS_PER_QUIZ = 1;

const validateQuizPayload = (body) => {
  const errors = [];
  if (!body.title || String(body.title).trim().length < 3) {
    errors.push('Quiz title must be at least 3 characters.');
  }
  if (!body.description || String(body.description).trim().length < 5) {
    errors.push('Quiz description must be at least 5 characters.');
  }
  if (!body.subject || !String(body.subject).trim()) {
    errors.push('Subject is required.');
  }
  if (!body.category || !String(body.category).trim()) {
    errors.push('Category is required.');
  }
  if (!['Easy', 'Medium', 'Hard'].includes(body.difficulty || 'Medium')) {
    errors.push('Difficulty must be Easy, Medium, or Hard.');
  }
  if (body.level && !['Beginner', 'Intermediate', 'Advanced'].includes(body.level)) {
    errors.push('Course level must be Beginner, Intermediate, or Advanced.');
  }
  const duration = Number(body.durationMinutes);
  if (!Number.isFinite(duration) || duration < 1 || duration > 180) {
    errors.push('Duration must be between 1 and 180 minutes.');
  }
  if (!Array.isArray(body.questions) || body.questions.length < MIN_QUESTIONS_PER_QUIZ) {
    errors.push(`At least ${MIN_QUESTIONS_PER_QUIZ} question is required.`);
  } else if (body.questions.length > MAX_QUESTIONS_PER_QUIZ) {
    errors.push(`A quiz cannot exceed ${MAX_QUESTIONS_PER_QUIZ} questions.`);
  } else {
    body.questions.forEach((q, idx) => {
      const qNum = idx + 1;
      if (!q.questionText || String(q.questionText).trim().length < 3) {
        errors.push(`Question ${qNum}: question text must be at least 3 characters.`);
      }
      if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some((o) => !String(o || '').trim())) {
        errors.push(`Question ${qNum}: must provide 4 non-empty options.`);
      }
      const correctIdx = Number(q.correctOptionIndex);
      if (!Number.isInteger(correctIdx) || correctIdx < 0 || correctIdx > 3) {
        errors.push(`Question ${qNum}: correctOptionIndex must be 0, 1, 2, or 3.`);
      }
      const marks = Number(q.marks ?? 1);
      if (!Number.isFinite(marks) || marks < 1 || marks > 100) {
        errors.push(`Question ${qNum}: marks must be between 1 and 100.`);
      }
    });
  }
  return errors;
};

const validateCoursePayload = (body) => {
  const errors = [];
  if (!body.title || !String(body.title).trim()) {
    errors.push('Course title is required.');
  }
  if (!body.description || String(body.description).trim().length < 10) {
    errors.push('Course description must be at least 10 characters.');
  }
  if (body.iconKey && !['java', 'python', 'c', 'cpp', 'code'].includes(body.iconKey)) {
    errors.push('Invalid course icon key.');
  }
  return errors;
};

module.exports = {
  isValidEmail,
  validateQuizPayload,
  validateCoursePayload,
  MAX_QUESTIONS_PER_QUIZ,
  MIN_QUESTIONS_PER_QUIZ,
};
