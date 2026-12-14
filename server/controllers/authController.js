const User = require('../models/User');
const { generateToken } = require('../utilities/jwt');
const { isValidEmail } = require('../utilities/validation');
const { logActivity } = require('../utilities/activityLogger');

// POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, institution } = req.body;

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({ message: 'Name must be at least 2 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    // Public registration allows student or host; admin accounts are seeded or promoted by admin
    const safeRole = role === 'host' ? 'host' : 'student';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: safeRole,
      institution: institution ? String(institution).trim() : '',
    });

    await logActivity({
      actor: user,
      action: 'USER_REGISTERED',
      details: `${user.name} registered as ${user.role}`,
    });

    const token = generateToken(user);
    return res.status(201).json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been deactivated by an administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user);
    return res.json({
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
};

// PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, institution } = req.body;
    if (name !== undefined) {
      if (String(name).trim().length < 2) {
        return res.status(400).json({ message: 'Name must be at least 2 characters.' });
      }
      req.user.name = String(name).trim();
    }
    if (institution !== undefined) {
      req.user.institution = String(institution).trim();
    }
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, updateProfile };
