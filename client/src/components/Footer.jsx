import { useNavigate } from 'react-router-dom';

export default function Footer() {
  const navigate = useNavigate();

  function scrollTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else navigate('/');
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">

        <div className="footer-brand">
          <div className="footer-logo">🧠 <span>IntelliQuiz</span></div>
          <p className="footer-tagline">
            Master any subject with AI-generated quizzes.<br />
            Track your progress, identify weak areas, and compete globally.
          </p>
        </div>

        <div className="footer-links-col">
          <h4>Navigate</h4>
          <button className="footer-link" onClick={() => scrollTo('home')}>Home</button>
          <button className="footer-link" onClick={() => scrollTo('features')}>Features</button>
          <button className="footer-link" onClick={() => scrollTo('how-it-works')}>How It Works</button>
          <button className="footer-link" onClick={() => navigate('/leaderboard')}>Leaderboard</button>
          <button className="footer-link" onClick={() => navigate('/register')}>Start Quiz</button>
        </div>

        <div className="footer-links-col">
          <h4>Account</h4>
          <button className="footer-link" onClick={() => navigate('/register')}>Create Account</button>
          <button className="footer-link" onClick={() => navigate('/login')}>Sign In</button>
          <button className="footer-link" onClick={() => navigate('/dashboard')}>Dashboard</button>
        </div>

      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} IntelliQuiz. All rights reserved.</span>
        <span className="footer-made"></span>
      </div>
    </footer>
  );
}
