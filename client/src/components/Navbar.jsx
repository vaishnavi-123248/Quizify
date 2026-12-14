import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, Radio } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout, getDashboardPath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <NavLink to="/courses" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Courses
          </NavLink>
          <NavLink to="/quizzes" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Quiz Library
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Leaderboard
          </NavLink>
          <NavLink to="/live" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
              <Radio size={15} /> Live Quiz
            </span>
          </NavLink>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to={getDashboardPath()} className="btn btn-primary btn-sm">
                <LayoutDashboard size={16} />
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm" title="Log out">
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div
          style={{
            borderTop: '1px solid var(--border)',
            background: 'rgba(33, 23, 46, 0.96)',
            backdropFilter: 'blur(18px)',
            padding: '1rem 1.25rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.65rem',
          }}
        >
          <NavLink to="/" end className="nav-link" onClick={() => setMobileOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/courses" className="nav-link" onClick={() => setMobileOpen(false)}>
            Courses
          </NavLink>
          <NavLink to="/quizzes" className="nav-link" onClick={() => setMobileOpen(false)}>
            Quiz Library
          </NavLink>
          <NavLink to="/leaderboard" className="nav-link" onClick={() => setMobileOpen(false)}>
            Leaderboard
          </NavLink>
          <NavLink to="/live" className="nav-link" onClick={() => setMobileOpen(false)}>
            Live Quiz
          </NavLink>
          <div style={{ display: 'flex', gap: '0.65rem', marginTop: '0.5rem' }}>
            {isAuthenticated ? (
              <>
                <Link
                  to={getDashboardPath()}
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  {user?.name?.split(' ')[0]}'s Dashboard
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => setMobileOpen(false)}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
