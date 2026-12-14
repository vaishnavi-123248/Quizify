const express = require('express');
const {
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
} = require('../controllers/courseController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', optionalAuth, listCourses);
router.get('/:id', optionalAuth, getCourseById);
router.post('/:id/enroll', protect, toggleCourseEnrollment);
router.post('/:id/chapters/:chapterId/toggle', protect, toggleLessonCompletion);

router.post('/', protect, authorize('admin'), createCourse);
router.put('/:id', protect, authorize('admin'), updateCourse);
router.delete('/:id', protect, authorize('admin'), deleteCourse);

router.post('/:id/topics', protect, authorize('admin'), addCourseTopic);
router.put('/:id/topics/:topicId', protect, authorize('admin'), updateCourseTopic);
router.delete('/:id/topics/:topicId', protect, authorize('admin'), deleteCourseTopic);

module.exports = router;
