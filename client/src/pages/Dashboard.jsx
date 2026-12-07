import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getAnalytics } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getAnalytics(user.id)
      .then(res => setAnalytics(res.data))
      .catch(() => setAnalytics({ attempts: [], averageScore: 0, totalQuizzes: 0, weakAreas: [], bestSubject: null }))
      .finally(() => setLoading(false));
  }, [user]);

  const stats = [
    { icon: '📝', val: analytics?.totalQuizzes ?? 0, lbl: 'Quizzes Taken' },
    { icon: '🎯', val: analytics?.averageScore ? `${analytics.averageScore}%` : '—', lbl: 'Avg Score' },
    { icon: '🏆', val: analytics?.bestSubject ?? '—', lbl: 'Best Subject' },
    { icon: '⚠️', val: analytics?.weakAreas?.length ?? 0, lbl: 'Weak Areas' },
  ];

  function medal(i) { return ['🥇','🥈','🥉'][i] ?? `#${i+1}`; }
  function pctColor(p) { return p >= 80 ? 'pct-high' : p >= 60 ? 'pct-mid' : 'pct-low'; }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container">

          <motion.div
            className="dashboard-header"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            <p>Welcome back</p>
            <h1>{user?.name}</h1>
          </motion.div>

          <motion.div
            className="stats-grid"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          >
            {stats.map((s, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-val">{loading ? '…' : s.val}</div>
                <div className="stat-lbl">{s.lbl}</div>
              </div>
            ))}
          </motion.div>

          <motion.div
            className="cta-banner"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            <div>
              <h2>Ready to test your knowledge?</h2>
              <p>Generate a custom AI quiz on any topic in seconds.</p>
            </div>
            <button className="btn btn-amber" onClick={() => navigate('/generate')}>
              ✨ Create New Quiz
            </button>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20, alignItems: 'start' }}>

            <motion.div
              className="card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            >
              <div className="section-title">📋 Recent Attempts</div>
              {loading ? (
                <div className="spinner-wrap"><div className="spinner" /></div>
              ) : analytics?.attempts?.length ? (
                <table className="recent-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject</th>
                      <th>Difficulty</th>
                      <th>Score</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...analytics.attempts].reverse().slice(0, 8).map((a, i) => (
                      <tr key={a.id || i}>
                        <td>{medal(i)}</td>
                        <td style={{ fontWeight: 700 }}>{a.subject}</td>
                        <td>
                          <span className={`diff-pill pill-${a.difficulty}`}>{a.difficulty}</span>
                        </td>
                        <td className={`pct-text ${pctColor(a.percentage)}`}>{a.percentage}%</td>
                        <td style={{ color: 'var(--brown-pale)' }}>
                          {new Date(a.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <span className="empty-state-icon">🎯</span>
                  <h3>No attempts yet</h3>
                  <p>Take your first quiz to start tracking progress.</p>
                  <button className="btn btn-amber" onClick={() => navigate('/generate')}>
                    Start Quiz
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              className="card"
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            >
              <div className="section-title">⚠️ Weak Areas</div>
              {loading ? (
                <div className="spinner-wrap"><div className="spinner" /></div>
              ) : analytics?.weakAreas?.length ? (
                <>
                  <div className="weak-tags">
                    {analytics.weakAreas.map(w => <span className="weak-tag" key={w}>{w}</span>)}
                  </div>
                  <hr className="divider" />
                  <p style={{ fontSize: 13, color: 'var(--brown-light)', lineHeight: 1.6 }}>
                    Focus your next quiz on these topics to improve your overall score.
                  </p>
                  <button
                    className="btn btn-outline btn-full"
                    style={{ marginTop: 16 }}
                    onClick={() => navigate('/generate')}
                  >
                    Practice Weak Areas
                  </button>
                </>
              ) : (
                <p style={{ color: 'var(--brown-light)', fontSize: 14, lineHeight: 1.7 }}>
                  {analytics?.totalQuizzes
                    ? '🎉 No weak areas! Keep it up.'
                    : 'Complete a quiz to identify areas for improvement.'}
                </p>
              )}
            </motion.div>

          </div>
        </div>
      </div>
    </>
  );
}
