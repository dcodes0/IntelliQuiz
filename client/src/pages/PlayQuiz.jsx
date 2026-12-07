import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { evaluateQuiz } from '../services/api';
import { useQuiz } from '../context/QuizContext';
import Navbar from '../components/Navbar';

const LETTERS = ['A','B','C','D'];

export default function PlayQuiz() {
  const { state, setAnswer, goToQuestion, resetQuiz } = useQuiz();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!state) {
    return (
      <>
        <Navbar />
        <div className="page-center">
          <div className="empty-state">
            <span className="empty-state-icon">🎯</span>
            <h3>No active quiz</h3>
            <p>Generate a quiz first to start playing.</p>
            <button className="btn btn-amber" onClick={() => navigate('/generate')}>
              Create Quiz
            </button>
          </div>
        </div>
      </>
    );
  }

  const { questions, answers, currentIndex, config } = state;
  const q   = questions[currentIndex];
  const pct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const answered = answers.filter(a => a !== null).length;

  async function handleSubmit() {
    if (answered < questions.length) {
      const ok = window.confirm(`You've only answered ${answered}/${questions.length} questions. Submit anyway?`);
      if (!ok) return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await evaluateQuiz({
        questions,
        answers,
        subject: config.subject,
        difficulty: config.difficulty,
      });
      sessionStorage.setItem('qf_result', JSON.stringify({ ...res.data, config, questions }));
      resetQuiz();
      navigate('/results');
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed. Please try again.');
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="quiz-wrap">

          <div className="quiz-top">
            <div className="quiz-meta">
              <strong>{config.subject}</strong> · <span style={{ textTransform: 'capitalize' }}>{config.difficulty}</span>
            </div>
            <div className="quiz-meta">
              {answered}/{questions.length} answered
            </div>
          </div>

          <div className="progress-bar-outer">
            <div className="progress-bar-inner" style={{ width: `${pct}%` }} />
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              className="question-card"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <div className="question-num">
                Question {currentIndex + 1} of {questions.length}
              </div>
              <p className="question-text">{q.question}</p>
            </motion.div>
          </AnimatePresence>

          <div className="options-list">
            {q.options.map((opt, i) => (
              <button
                key={i}
                className={`option-btn ${answers[currentIndex] === i ? 'selected' : ''}`}
                onClick={() => {
                  setAnswer(currentIndex, i);
                  if (currentIndex < questions.length - 1) {
                    setTimeout(() => goToQuestion(currentIndex + 1), 420);
                  }
                }}
              >
                <span className="option-letter">{LETTERS[i]}</span>
                {opt}
              </button>
            ))}
          </div>

          <div className="quiz-nav" style={{ marginTop: 28 }}>
            <button
              className="btn btn-outline"
              disabled={currentIndex === 0}
              onClick={() => goToQuestion(currentIndex - 1)}
            >
              ← Back
            </button>

            <div className="dot-nav">
              {questions.map((_, i) => (
                <button
                  key={i}
                  className={`dot ${i === currentIndex ? 'current' : ''} ${answers[i] !== null ? 'answered' : ''}`}
                  onClick={() => goToQuestion(i)}
                  title={`Q${i + 1}`}
                />
              ))}
            </div>

            {currentIndex < questions.length - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() => goToQuestion(currentIndex + 1)}
              >
                Next →
              </button>
            ) : (
              <button
                className="btn btn-amber"
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? 'Submitting…' : '✔ Submit Quiz'}
              </button>
            )}
          </div>

        </div>
      </div>
    </>
  );
}
