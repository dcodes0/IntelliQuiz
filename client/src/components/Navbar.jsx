import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout }    = useAuth();
  const navigate            = useNavigate();
  const location            = useLocation();
  const [menuOpen, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => { setMenu(false); }, [location.pathname]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  function handleLogout() { logout(); navigate('/'); }

  function scrollTo(id) {
    if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
    setMenu(false);
  }

  return (
    <nav className={`navbar${scrolled ? ' navbar-scrolled' : ''}`}>
      <div className="navbar-logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        🧠 <span>IntelliQuiz</span>
      </div>
      <div className="navbar-links">
        {user ? (
          <>
            <NavLink to="/dashboard"   className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
            <NavLink to="/generate"    className={({ isActive }) => isActive ? 'active' : ''}>New Quiz</NavLink>
            <NavLink to="/leaderboard" className={({ isActive }) => isActive ? 'active' : ''}>Leaderboard</NavLink>
          </>
        ) : (
          <>
            <button className="nav-text-btn" onClick={() => scrollTo('home')}>Home</button>
            <button className="nav-text-btn" onClick={() => scrollTo('features')}>Features</button>
            <button className="nav-text-btn" onClick={() => scrollTo('how-it-works')}>How It Works</button>
            <NavLink to="/leaderboard" className={({ isActive }) => isActive ? 'active' : ''}>Leaderboard</NavLink>
          </>
        )}
      </div>

      <div className="navbar-actions">
        {user ? (
          <>
            <div className="avatar" title={user.name}>{user.name?.[0]?.toUpperCase() || '?'}</div>
            <button className="btn btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login"    className="btn btn-ghost nav-auth-btn">Login</NavLink>
            <NavLink to="/register" className="btn btn-amber nav-register-btn">Start Quiz →</NavLink>
          </>
        )}
      </div>

      <button
        className={`hamburger${menuOpen ? ' open' : ''}`}
        onClick={() => setMenu(v => !v)}
        aria-label="Toggle menu"
      >
        <span /><span /><span />
      </button>

      {menuOpen && (
        <div className="mobile-menu">
          {user ? (
            <>
              <NavLink to="/dashboard"   onClick={() => setMenu(false)}>Dashboard</NavLink>
              <NavLink to="/generate"    onClick={() => setMenu(false)}>New Quiz</NavLink>
              <NavLink to="/leaderboard" onClick={() => setMenu(false)}>Leaderboard</NavLink>
              <hr className="mobile-divider" />
              <button className="mobile-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="mobile-nav-link" onClick={() => scrollTo('home')}>Home</button>
              <button className="mobile-nav-link" onClick={() => scrollTo('features')}>Features</button>
              <button className="mobile-nav-link" onClick={() => scrollTo('how-it-works')}>How It Works</button>
              <NavLink to="/leaderboard" onClick={() => setMenu(false)}>Leaderboard</NavLink>
              <hr className="mobile-divider" />
              <NavLink to="/login"    className="mobile-btn" onClick={() => setMenu(false)}>Login</NavLink>
              <NavLink to="/register" className="mobile-btn mobile-btn-amber" onClick={() => setMenu(false)}>Start Quiz →</NavLink>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
