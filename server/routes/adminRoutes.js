const express = require('express');
const {
  getAdminStats,
  listUsers,
  updateUserByAdmin,
  deleteUserByAdmin,
  listAllQuizzesAdmin,
  listAllResultsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', listUsers);
router.patch('/users/:id', updateUserByAdmin);
router.delete('/users/:id', deleteUserByAdmin);
router.get('/quizzes', listAllQuizzesAdmin);
router.get('/results', listAllResultsAdmin);

module.exports = router;
