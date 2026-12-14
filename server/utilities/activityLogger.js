const mongoose = require('mongoose');
const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ actor = null, actorName = 'System', actorRole = 'system', action, details }) => {
  try {
    if (mongoose.connection.readyState !== 1) return;
    await ActivityLog.create({
      actor: actor ? actor._id || actor : null,
      actorName: actor?.name || actorName,
      actorRole: actor?.role || actorRole,
      action,
      details,
    });
  } catch (err) {
    // Non-critical logging error should never break main flow
    console.error('Activity log write failed:', err.message);
  }
};

module.exports = { logActivity };
