const express = require('express');
const {
  listQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  toggleQuizAvailability,
  getHostAnalytics,
} = require('../controllers/quizController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/host/analytics', protect, authorize('host', 'admin'), getHostAnalytics);
router.get('/', optionalAuth, listQuizzes);
router.get('/:id', optionalAuth, getQuizById);
router.post('/', protect, authorize('host', 'admin'), createQuiz);
router.put('/:id', protect, authorize('host', 'admin'), updateQuiz);
router.patch('/:id/availability', protect, authorize('host', 'admin'), toggleQuizAvailability);
router.delete('/:id', protect, authorize('host', 'admin'), deleteQuiz);

module.exports = router;
