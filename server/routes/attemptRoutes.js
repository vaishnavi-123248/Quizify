const express = require('express');
const {
  submitAttempt,
  getMyAttempts,
  getAttemptById,
  getAttemptsForQuiz,
} = require('../controllers/attemptController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/submit', protect, submitAttempt);
router.get('/my', protect, getMyAttempts);
router.get('/quiz/:quizId', protect, authorize('host', 'admin'), getAttemptsForQuiz);
router.get('/:id', protect, getAttemptById);

module.exports = router;
