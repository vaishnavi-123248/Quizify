const express = require('express');
const {
  createLiveSession,
  getMyLiveSessions,
  getLiveSessionByPin,
} = require('../controllers/liveController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/create', protect, authorize('host', 'admin'), createLiveSession);
router.get('/my', protect, authorize('host', 'admin'), getMyLiveSessions);
router.get('/:pin', getLiveSessionByPin);

module.exports = router;
