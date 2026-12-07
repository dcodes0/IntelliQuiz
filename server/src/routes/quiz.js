const express    = require('express');
const { v4: uuidv4 } = require('uuid');
const { authenticate } = require('../middleware/auth');
const { generateQuestions, evaluateQuiz } = require('../services/questionGenerator');
const { getIsConnected } = require('../config/database');
const QuizAttempt = require('../models/QuizAttempt');
const store      = require('../data/store');

const router = express.Router();

router.post('/generate', authenticate, async (req, res) => {
  try {
    const { subject, difficulty, questionCount } = req.body;

    if (!subject || !difficulty || !questionCount)
      return res.status(400).json({ error: 'subject, difficulty and questionCount are required' });
    if (!['beginner', 'moderate', 'advanced'].includes(difficulty))
      return res.status(400).json({ error: 'difficulty must be beginner | moderate | advanced' });
    if (![5, 10, 15].includes(Number(questionCount)))
      return res.status(400).json({ error: 'questionCount must be 5, 10, or 15' });

    const questions = await generateQuestions(subject, difficulty, Number(questionCount));
    res.json({ questions });
  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: 'Failed to generate questions' });
  }
});

router.post('/evaluate', authenticate, async (req, res) => {
  try {
    const { questions, answers, subject, difficulty } = req.body;

    if (!questions || !answers || !Array.isArray(questions) || !Array.isArray(answers))
      return res.status(400).json({ error: 'questions[] and answers[] are required' });

    const result = evaluateQuiz(questions, answers);

    const attemptData = {
      userId:        req.user.id,
      subject,
      difficulty,
      questionCount: questions.length,
      questions,
      userAnswers:   answers,
      score:         result.score,
      percentage:    result.percentage,
      weakAreas:     result.weakAreas,
      suggestions:   result.suggestions,
      completedAt:   new Date(),
    };

    if (getIsConnected()) {
      attemptData.userName = req.user.name || 'Unknown';

      if (!req.user.name) {
        try {
          const User = require('../models/User');
          const user = await User.findById(req.user.id).select('name');
          if (user) attemptData.userName = user.name;
        } catch (userErr) {
          console.warn('Could not fetch user name:', userErr.message);
        }
      }

      await QuizAttempt.create(attemptData);
    } else {
      const user = store.getUserById(req.user.id);
      store.addAttempt({
        id:           uuidv4(),
        userId:       req.user.id,
        userName:     user ? user.name : 'Unknown',
        subject,
        difficulty,
        questionCount: questions.length,
        score:        result.score,
        percentage:   result.percentage,
        weakAreas:    result.weakAreas,
        completedAt:  new Date().toISOString(),
      });
    }

    res.json(result);
  } catch (err) {
    console.error('Evaluate error:', err);
    res.status(500).json({ error: 'Failed to evaluate quiz' });
  }
});

module.exports = router;
