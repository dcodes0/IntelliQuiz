import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { generateQuiz } from '../services/api';
import { useQuiz } from '../context/QuizContext';
import Navbar from '../components/Navbar';

const SUGGESTIONS = [
  'JavaScript','Python','React','Machine Learning',
  'World History','Biology','Mathematics','Physics',
  'Economics','Philosophy','Chemistry','Data Structures',
];

const DIFFICULTIES = [
  { id: 'beginner',  icon: '🌱', label: 'Beginner',  desc: 'Foundational concepts' },
  { id: 'moderate',  icon: '🔥', label: 'Moderate',  desc: 'Applied knowledge' },
  { id: 'advanced',  icon: '⚡', label: 'Advanced',  desc: 'Expert-level depth' },
];

const COUNTS = [5, 10, 15];

export default function GenerateQuiz() {
  const [subject, setSubject]       = useState('');
  const [difficulty, setDifficulty] = useState('moderate');
  const [count, setCount]           = useState(10);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const { startQuiz } = useQuiz();
  const navigate      = useNavigate();

  async function handleGenerate() {
    if (!subject.trim()) { setError('Please enter a topic.'); return; }
    setLoading(true);
    setError('');
    try {
      const res = await generateQuiz({ subject: subject.trim(), difficulty, questionCount: count });
      startQuiz(res.data.questions, { subject: subject.trim(), difficulty });
      navigate('/play');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container" style={{ maxWidth: 640 }}>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div style={{ marginBottom: 32, textAlign: 'center' }}>
              <h1 style={{ fontSize: 36, marginBottom: 8 }}>✨ Create a Quiz</h1>
              <p style={{ color: 'var(--brown-light)' }}>
                Enter any topic and our AI will generate tailored questions for you.
              </p>
            </div>

            <div className="card">
              {error && <div className="alert alert-error">⚠️ {error}</div>}

              <div className="form-group">
                <label className="form-label">Topic or Subject</label>
                <input
                  className="form-input"
                  type="text"
                  placeholder="e.g. JavaScript, World War II, Photosynthesis…"
                  value={subject}
                  onChange={e => { setSubject(e.target.value); setError(''); }}
                  onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                  autoFocus
                />
                <div className="suggestion-chips" style={{ marginTop: 10 }}>
                  {SUGGESTIONS.map(s => (
                    <button key={s} className="sugg-chip" onClick={() => setSubject(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <hr className="divider" />

              <span className="setup-step-label">Difficulty</span>
              <div className="diff-cards">
                {DIFFICULTIES.map(d => (
                  <button
                    key={d.id}
                    className={`diff-card ${difficulty === d.id ? 'active' : ''}`}
                    onClick={() => setDifficulty(d.id)}
                  >
                    <div className="diff-card-icon">{d.icon}</div>
                    <div className="diff-card-label">{d.label}</div>
                    <div className="diff-card-desc">{d.desc}</div>
                  </button>
                ))}
              </div>

              <hr className="divider" />
              <span className="setup-step-label">Number of Questions</span>
              <div className="count-cards">
                {COUNTS.map(n => (
                  <button
                    key={n}
                    className={`count-card ${count === n ? 'active' : ''}`}
                    onClick={() => setCount(n)}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <button
                className="btn btn-amber btn-full"
                disabled={loading}
                onClick={handleGenerate}
                style={{ fontSize: 16, padding: '16px' }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
                    <span className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} />
                    Generating questions…
                  </span>
                ) : '🚀 Generate Quiz'}
              </button>

              {loading && (
                <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--brown-light)', marginTop: 12 }}>
                  This may take a few seconds…
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  );
}
