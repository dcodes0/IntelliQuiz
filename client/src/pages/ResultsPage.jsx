import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/Navbar';

function gradeInfo(pct) {
  if (pct === 100) return { label: 'Perfect!', color: '#7a8c6e', emoji: '🏆' };
  if (pct >= 80)  return { label: 'Excellent', color: '#7a8c6e', emoji: '🌟' };
  if (pct >= 60)  return { label: 'Good',     color: '#c97d2e', emoji: '👍' };
  if (pct >= 40)  return { label: 'Fair',     color: '#b07d56', emoji: '📚' };
  return                  { label: 'Keep Trying', color: '#b94a2c', emoji: '💪' };
}

function topicPerf(questions, answers) {
  const map = {};
  questions.forEach((q, i) => {
    const topic = q.topic || 'General';
    if (!map[topic]) map[topic] = { correct: 0, total: 0 };
    map[topic].total++;
    if (answers[i] === q.correctAnswer) map[topic].correct++;
  });
  return Object.entries(map).map(([topic, d]) => ({
    topic,
    pct: Math.round((d.correct / d.total) * 100),
    correct: d.correct,
    total: d.total,
  }));
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('qf_result');
    if (!raw) { navigate('/generate'); return; }
    setResult(JSON.parse(raw));
  }, [navigate]);

  if (!result) return null;

  const { score, total, percentage, weakAreas, suggestions, config, questions, breakdown } = result;
  const grade    = gradeInfo(percentage);
  const topics   = topicPerf(questions, breakdown.map(b => (b.correct ? questions[breakdown.indexOf(b)].correctAnswer : -1)));

  const dots     = breakdown.map(b => b.correct);

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container" style={{ maxWidth: 720 }}>

          <motion.div
            className="card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="results-hero">
              <span className="results-emoji">{grade.emoji}</span>
              <div className="results-grade" style={{ color: grade.color }}>{grade.label}</div>
              <div className="results-pct" style={{ color: grade.color }}>{percentage}%</div>
              <p className="results-score-sub">
                {score} / {total} correct · <strong>{config.subject}</strong> · <span style={{ textTransform: 'capitalize' }}>{config.difficulty}</span>
              </p>
            </div>

            <hr className="divider" />

            <div className="section-title" style={{ marginBottom: 12 }}>📌 Answer Breakdown</div>
            <div className="breakdown-dots">
              {dots.map((correct, i) => (
                <div key={i} className={`bkd-dot ${correct ? 'c' : 'w'}`} title={`Q${i+1}`}>
                  {i + 1}
                </div>
              ))}
            </div>

            <hr className="divider" />

            {topics.length > 0 && (
              <>
                <div className="section-title">📊 Topic Performance</div>
                {topics.map(t => (
                  <div className="topic-bar" key={t.topic}>
                    <div className="topic-bar-label">
                      <span>{t.topic}</span>
                      <span>{t.correct}/{t.total} ({t.pct}%)</span>
                    </div>
                    <div className="topic-bar-outer">
                      <motion.div
                        className="topic-bar-inner"
                        style={{ background: t.pct >= 70 ? 'var(--sage)' : t.pct >= 40 ? 'var(--amber)' : 'var(--rust)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${t.pct}%` }}
                        transition={{ delay: 0.3, duration: 0.8 }}
                      />
                    </div>
                  </div>
                ))}
                <hr className="divider" />
              </>
            )}

            {weakAreas?.length > 0 && (
              <>
                <div className="section-title">⚠️ Weak Areas</div>
                <div className="weak-tags">
                  {weakAreas.map(w => <span className="weak-tag" key={w}>{w}</span>)}
                </div>
                <hr className="divider" />
              </>
            )}

            {suggestions?.length > 0 && (
              <>
                <div className="section-title">💡 Suggestions</div>
                <ul className="suggestions-list">
                  {suggestions.map((s, i) => (
                    <li key={i}><span className="sugg-arrow">→</span>{s}</li>
                  ))}
                </ul>
                <hr className="divider" />
              </>
            )}
            <div className="results-actions">
              <button className="btn btn-amber" onClick={() => navigate('/generate')}>
                ✨ New Quiz
              </button>
              <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                📊 Dashboard
              </button>
              <button className="btn btn-outline" onClick={() => navigate('/leaderboard')}>
                🏆 Leaderboard
              </button>
            </div>

          </motion.div>
        </div>
      </div>
    </>
  );
}
