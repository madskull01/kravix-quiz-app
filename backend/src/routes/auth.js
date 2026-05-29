const express = require('express');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const { signAccessToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

function requireFields(obj, fields) {
  for (const f of fields) {
    if (obj[f] === undefined || obj[f] === null || obj[f] === '') {
      return f;
    }
  }
  return null;
}

router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body || {};

    const missing = requireFields({ username, password, role }, ['username', 'password', 'role']);
    if (missing) return res.status(400).json({ message: `Missing field: ${missing}` });
    if (!['admin', 'user'].includes(role)) return res.status(400).json({ message: 'Invalid role' });

    const existing = await User.findOne({ username });
    if (existing) return res.status(409).json({ message: 'Username already exists' });

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({ username, passwordHash, role });

    return res.status(201).json({
      message: 'Registered successfully',
      user: { _id: user._id, username: user.username, role: user.role }
    });
  } catch (err) {
    return res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {};
    const missing = requireFields({ username, password }, ['username', 'password']);
    if (missing) return res.status(400).json({ message: `Missing field: ${missing}` });

    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = signAccessToken(user);

    return res.json({
      accessToken,
      user: { _id: user._id, username: user.username, role: user.role }
    });
  } catch (_err) {
    return res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;

