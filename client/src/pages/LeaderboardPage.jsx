import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getLeaderboard } from '../services/api';
import Navbar from '../components/Navbar';

const DIFFICULTIES = ['', 'beginner', 'moderate', 'advanced'];

export default function LeaderboardPage() {
  const [entries, setEntries]     = useState([]);
  const [subject, setSubject]     = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    setLoading(true);
    getLeaderboard({ subject: subject || undefined, difficulty: difficulty || undefined })
      .then(res => setEntries(res.data))
      .catch(() => setEntries([]))
      .finally(() => setLoading(false));
  }, [subject, difficulty]);

  function medal(i) {
    if (i === 0) return '🥇';
    if (i === 1) return '🥈';
    if (i === 2) return '🥉';
    return i + 1;
  }

  function pctClass(p) { return p >= 80 ? 'pct-high' : p >= 60 ? 'pct-mid' : 'pct-low'; }

  return (
    <>
      <Navbar />
      <div className="page">
        <div className="container" style={{ maxWidth: 800 }}>

          <motion.div
            style={{ textAlign: 'center', marginBottom: 32 }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          >
            <h1>🏆 Leaderboard</h1>
            <p style={{ color: 'var(--brown-light)', marginTop: 8 }}>
              Top quiz scores across all subjects and difficulties.
            </p>
          </motion.div>

          {/* Filters */}
          <motion.div
            className="lb-filters"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          >
            <input
              className="form-input"
              style={{ maxWidth: 260, marginBottom: 0 }}
              type="text"
              placeholder="Filter by subject…"
              value={subject}
              onChange={e => setSubject(e.target.value)}
            />
            <div className="chips">
              {DIFFICULTIES.map(d => (
                <button
                  key={d}
                  className={`chip ${difficulty === d ? 'active' : ''}`}
                  onClick={() => setDifficulty(d)}
                >
                  {d || 'All'}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="card"
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          >
            {loading ? (
              <div className="spinner-wrap">
                <div className="spinner" />
                <p style={{ color: 'var(--brown-light)', fontSize: 14 }}>Loading scores…</p>
              </div>
            ) : entries.length === 0 ? (
              <div className="empty-state">
                <span className="empty-state-icon">🏆</span>
                <h3>No scores yet</h3>
                <p>Be the first to complete a quiz and claim the top spot!</p>
              </div>
            ) : (
              <table className="lb-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Player</th>
                    <th>Subject</th>
                    <th>Difficulty</th>
                    <th>Score</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((e, i) => (
                    <motion.tr
                      key={e.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <td><span className="medal">{medal(i)}</span></td>
                      <td style={{ fontWeight: 700 }}>{e.userName}</td>
                      <td>{e.subject}</td>
                      <td>
                        <span className={`diff-pill pill-${e.difficulty}`}>{e.difficulty}</span>
                      </td>
                      <td className={`pct-text ${pctClass(e.percentage)}`}>{e.percentage}%</td>
                      <td style={{ color: 'var(--brown-pale)', fontSize: 13 }}>
                        {new Date(e.completedAt).toLocaleDateString()}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            )}
          </motion.div>

        </div>
      </div>
    </>
  );
}