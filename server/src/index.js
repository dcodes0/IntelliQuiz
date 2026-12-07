require('dotenv').config();

const express = require('express');
const cors    = require('cors');

const { connectDB, getIsConnected } = require('./config/database');
const authRouter                    = require('./routes/auth');
const quizRouter                    = require('./routes/quiz');
const { leaderboardRouter, analyticsRouter } = require('./routes/leaderboard');

const app  = express();
const PORT = process.env.PORT || 5000;

process.on('uncaughtException', (err) => {
  console.error(' Uncaught Exception:', err.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  console.error(' Unhandled Rejection:', reason?.message ?? reason);
});

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/auth',        authRouter);
app.use('/quiz',        quizRouter);
app.use('/leaderboard', leaderboardRouter);
app.use('/analytics',   analyticsRouter);

app.get('/health', (_req, res) => {
  const hasGroq   = !!(process.env.GROQ_API_KEY   && process.env.GROQ_API_KEY   !== 'your_groq_api_key_here');
  const hasGemini = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here');
  res.json({
    status:   'ok',
    aiMode:   hasGroq ? 'groq' : hasGemini ? 'gemini' : 'mock',
    database: getIsConnected() ? 'mongodb' : 'memory',
  });
});

async function start() {
  await connectDB();

  app.listen(PORT, () => {
    const hasGroq   = !!(process.env.GROQ_API_KEY   && process.env.GROQ_API_KEY   !== 'your_groq_api_key_here');
    const hasGemini = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here');
    const aiMode    = hasGroq ? '🦙 Groq (primary)' : hasGemini ? ' Gemini (fallback)' : ' Mock generator';
    const dbMode    = getIsConnected() ? ' MongoDB' : ' In-memory';

    console.log('\n╔═══════════════════════════════════════╗');
    console.log('║         IntelliQuiz — Server          ║');
    console.log(`║         http://localhost:${PORT}         ║`);
    console.log('╚═══════════════════════════════════════╝\n');
  });
}

start();
