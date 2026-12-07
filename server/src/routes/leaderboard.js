const express = require('express');
const { authenticate } = require('../middleware/auth');
const { getIsConnected } = require('../config/database');
const QuizAttempt = require('../models/QuizAttempt');
const store = require('../data/store');

const leaderboardRouter = express.Router();
const analyticsRouter   = express.Router();

function avg(arr) { return arr.length ? arr.reduce((s, n) => s + n, 0) / arr.length : 0; }

function normaliseAttempt(a) {
  return {
    id:            a._id?.toString() ?? a.id,
    userId:        a.userId?.toString() ?? a.userId,
    userName:      a.userName ?? 'Unknown',
    subject:       a.subject,
    difficulty:    a.difficulty,
    questionCount: a.questionCount ?? a.numberOfQuestions,
    score:         a.score,
    percentage:    a.percentage,
    weakAreas:     a.weakAreas ?? a.weakTopics ?? [],
    suggestions:   a.suggestions ?? [],
    completedAt:   a.completedAt instanceof Date
                     ? a.completedAt.toISOString()
                     : (a.completedAt ?? new Date().toISOString()),
  };
}

leaderboardRouter.get('/', async (req, res) => {
  try {
    const { subject, difficulty } = req.query;

    if (getIsConnected()) {
      const filter = {};
      if (subject)    filter.subject    = { $regex: new RegExp(subject, 'i') };
      if (difficulty) filter.difficulty = difficulty;

      const entries = await QuizAttempt
        .find(filter)
        .sort({ percentage: -1 })
        .limit(20)
        .lean();

      return res.json(entries.map(normaliseAttempt));
    }

    res.json(store.getLeaderboard(subject, difficulty).map(normaliseAttempt));
  } catch (err) {
    console.error('Leaderboard error:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

analyticsRouter.get('/:userId', authenticate, async (req, res) => {
  if (req.user.id !== req.params.userId)
    return res.status(403).json({ error: 'Forbidden' });

  try {
    let rawAttempts;

    if (getIsConnected()) {
      rawAttempts = await QuizAttempt
        .find({ userId: req.params.userId })
        .sort({ completedAt: -1 })
        .lean();
    } else {
      rawAttempts = store.getAttemptsByUser(req.params.userId);
    }

    const attempts = rawAttempts.map(normaliseAttempt);

    if (!attempts.length) {
      return res.json({
        attempts: [],
        averageScore: 0,
        totalQuizzes: 0,
        weakAreas: [],
        bestSubject: null,
      });
    }

    const avgScore = Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length);

    const subjectMap = {};
    attempts.forEach(a => {
      if (!subjectMap[a.subject]) subjectMap[a.subject] = [];
      subjectMap[a.subject].push(a.percentage);
    });
    const bestSubject = Object.entries(subjectMap)
      .sort((a, b) => avg(b[1]) - avg(a[1]))[0]?.[0] || null;

    const weakFreq = {};
    attempts.flatMap(a => a.weakAreas).forEach(w => {
      weakFreq[w] = (weakFreq[w] || 0) + 1;
    });
    const weakAreas = Object.entries(weakFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k]) => k);

    res.json({ attempts, averageScore: avgScore, totalQuizzes: attempts.length, weakAreas, bestSubject });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

module.exports = { leaderboardRouter, analyticsRouter };
