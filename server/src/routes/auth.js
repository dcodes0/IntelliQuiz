const express    = require('express');
const bcrypt     = require('bcryptjs');
const jwt        = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getIsConnected } = require('../config/database');
const User       = require('../models/User');
const store      = require('../data/store');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function safeUser(doc) {
  return { id: doc._id?.toString() ?? doc.id, name: doc.name, email: doc.email };
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password are required' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const passwordHash = await bcrypt.hash(password, 10);

    let user;

    if (getIsConnected()) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing)
        return res.status(409).json({ error: 'Email already registered' });

      user = await User.create({ name, email, password: passwordHash });
    } else {
      if (store.getUserByEmail(email))
        return res.status(409).json({ error: 'Email already registered' });

      user = { id: uuidv4(), name, email, passwordHash, createdAt: new Date().toISOString() };
      store.addUser(user);
    }

    const token = jwt.sign(
      { id: user._id?.toString() ?? user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user: safeUser(user) });
  } catch (err) {
    console.error('Register error:', err);

    if (err.code === 11000)
      return res.status(409).json({ error: 'Email already registered' });
    res.status(500).json({ error: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });

    let user;
    let hash;

    if (getIsConnected()) {
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      hash = user.password;
    } else {
      user = store.getUserByEmail(email);
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      hash = user.passwordHash;
    }

    const valid = await bcrypt.compare(password, hash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { id: user._id?.toString() ?? user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: safeUser(user) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/me', async (req, res) => {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);

    let user;
    if (getIsConnected()) {
      user = await User.findById(decoded.id);
    } else {
      user = store.getUserById(decoded.id);
    }

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(safeUser(user));
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
