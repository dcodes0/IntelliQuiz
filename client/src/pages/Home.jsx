import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar  from '../components/Navbar';
import Footer  from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon: '🤖', title: 'AI-Powered Questions',   desc: 'AI crafts intelligent, topic-specific questions tailored to your chosen difficulty.' },
  { icon: '🎯', title: '3 Difficulty Levels',    desc: 'Beginner, Moderate, or Advanced — start where you are and level up over time.' },
  { icon: '📊', title: 'Instant Analytics',      desc: 'See your weak areas, topic-level scores, and personalised improvement suggestions immediately after each quiz.' },
  { icon: '🏆', title: 'Live Leaderboard',       desc: 'Compete with learners globally. Filter rankings by subject and difficulty to benchmark your progress.' },
  { icon: '💾', title: 'Persistent Progress',    desc: 'Stores every attempt, scores, and stats to track process.' },
  { icon: '⚡', title: 'Any Topic, Instantly',   desc: 'Type anything — from JavaScript to World History — and get a fully formed quiz in seconds.' },
];

const STEPS = [
  { n: '01', icon: '📝', title: 'Create Your Account',    desc: 'Register in seconds. No credit card, no friction — just sign up and go.' },
  { n: '02', icon: '🎯', title: 'Pick a Topic & Level',   desc: 'Enter any subject, choose Beginner / Moderate / Advanced, and select how many questions you want.' },
  { n: '03', icon: '🤖', title: 'AI Generates Your Quiz', desc: 'AI creates unique, relevant questions for you to practice and track your progress over time.' },
  { n: '04', icon: '📊', title: 'Review & Improve',       desc: 'Get your score instantly, see topic-by-topic breakdowns, identify weak areas, and tackle them next time.' },
];

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

export default function Home() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user }  = useAuth();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, [location.hash]);

  return (
    <>
      <Navbar />

      <section id="home" className="home-section hero-section">
        <div className="container">
          <motion.div
            className="hero"
            initial="hidden"
            animate="visible"
            variants={{ hidden: { opacity: 0, y: 32 }, visible: { opacity: 1, y: 0, transition: { duration: 0.55 } } }}
          >
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              Powered by AI
            </div>

            <h1>
              Master Any Subject<br />with <span>AI Quizzes</span>
            </h1>

            <p className="hero-sub">
              Generate custom quizzes on any topic in seconds. Get instant feedback,
              track your weak areas, and climb the leaderboard.
            </p>

            <div className="hero-ctas">
              {user ? (
                <button className="btn btn-amber" onClick={() => navigate('/generate')}>
                  ✨ Create a Quiz
                </button>
              ) : (
                <>
                  <button className="btn btn-amber" onClick={() => navigate('/register')}>
                    Get Started Free →
                  </button>
                  <button className="btn btn-outline" onClick={() => navigate('/login')}>
                    Sign In
                  </button>
                </>
              )}
              <button className="btn btn-outline" onClick={() => navigate('/leaderboard')}>
                🏆 Leaderboard
              </button>
            </div>

            <div className="hero-stats">
              {[['∞', 'Topics'], ['3', 'Difficulty Levels'], ['15', 'Qs per Quiz'], ['100%', 'Free']].map(([v, l]) => (
                <div className="hero-stat" key={l}>
                  <div className="hero-stat-val">{v}</div>
                  <div className="hero-stat-lbl">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="home-section features-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <p className="section-eyebrow">Why IntelliQuiz?</p>
            <h2>Everything you need to learn faster</h2>
            <p className="section-sub">
              From AI generation to persistent analytics — it's all built in.
            </p>
          </motion.div>

          <motion.div
            className="features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {FEATURES.map((f, i) => (
              <motion.div key={i} className="feature-card" variants={fadeUp}>
                <div className="feature-icon">{f.icon}</div>
                <div className="feature-title">{f.title}</div>
                <div className="feature-desc">{f.desc}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="how-it-works" className="home-section hiw-section">
        <div className="container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            transition={{ duration: 0.5 }}
          >
            <p className="section-eyebrow">Simple by design</p>
            <h2>From zero to quiz in four steps</h2>
            <p className="section-sub">No setup. No complexity. Just learning.</p>
          </motion.div>

          <motion.div
            className="hiw-steps"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
          >
            {STEPS.map((s, i) => (
              <motion.div key={i} className="hiw-step" variants={fadeUp}>
                <div className="hiw-step-number">{s.n}</div>
                <div className="hiw-step-icon">{s.icon}</div>
                <h3 className="hiw-step-title">{s.title}</h3>
                <p  className="hiw-step-desc">{s.desc}</p>
                {i < STEPS.length - 1 && <div className="hiw-connector" />}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="cta" className="home-section cta-full-section">
        <div className="container">
          <motion.div
            className="cta-full-card"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
            transition={{ duration: 0.55 }}
          >
            <span className="cta-full-emoji">🚀</span>
            <h2>Ready to test your knowledge?</h2>
            <p>
              Join thousands of learners using AI to study smarter.<br />
              Free forever.
            </p>
            <div className="hero-ctas" style={{ justifyContent: 'center' }}>
              {user ? (
                <button className="btn btn-amber" onClick={() => navigate('/generate')}>
                  ✨ Create a Quiz Now
                </button>
              ) : (
                <>
                  <button className="btn btn-amber" onClick={() => navigate('/register')}>
                    Create Free Account →
                  </button>
                  <button className="btn btn-outline" onClick={() => navigate('/login')}>
                    Sign In
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
}
