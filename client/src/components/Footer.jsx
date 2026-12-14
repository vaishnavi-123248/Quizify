import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '2rem',
            paddingBottom: '2.5rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div>
            <Logo />
            <p style={{ marginTop: '0.9rem', fontSize: '0.9rem', color: 'var(--muted)', maxWidth: '290px' }}>
              Making learning interactive through automated assessments, instant evaluation, progress analytics, and live competitions.
            </p>
          </div>
          <div>
            <h4>Platform</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <Link to="/courses">Programming Courses</Link>
              <Link to="/quizzes">Quiz Library</Link>
              <Link to="/leaderboard">Global Leaderboard</Link>
              <Link to="/live">Join Live Quiz</Link>
            </div>
          </div>
          <div>
            <h4>User Portals</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem' }}>
              <Link to="/register">Student Registration</Link>
              <Link to="/login">Host / Educator Login</Link>
              <Link to="/login">Administrator Portal</Link>
            </div>
          </div>
          <div>
            <h4>Highlights</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.9rem', color: 'var(--muted)' }}>
              <span>Instant Automated Grading</span>
              <span>Role-Based Access Control</span>
              <span>Real-Time Socket.IO Mode</span>
            </div>
          </div>
        </div>
        <div
          style={{
            paddingTop: '1.5rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.85rem',
            color: '#94a3b8',
          }}
        >
          <span>© {new Date().getFullYear()} Quizify – Interactive Learning & Quiz Management Platform.</span>
          <span>Built with the MERN Stack (MongoDB, Express, React, Node.js).</span>
        </div>
      </div>
    </footer>
  );
}
