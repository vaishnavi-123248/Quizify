import { Link } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  Zap,
  BarChart3,
  Trophy,
  Radio,
  ShieldCheck,
  Clock,
  GraduationCap,
  Presentation,
  Building2,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import CourseIllustration from '../components/CourseIllustration';

export default function HomePage() {
  const { isAuthenticated, getDashboardPath } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="badge badge-purple">
              <Sparkles size={14} /> Interactive Educational SaaS Platform
            </span>
            <h1 className="hero-title">
              Learn. Practice. <span className="gradient-text">Compete.</span>
            </h1>
            <p className="hero-subtitle">
              Quizify transforms traditional assessments into engaging, automated learning experiences—with instant grading, real-time live quiz competitions, and actionable performance analytics for students and educators.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
              <Link
                to={isAuthenticated ? getDashboardPath() : '/register'}
                className="btn btn-primary btn-lg"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
                <ArrowRight size={18} />
              </Link>
              <Link to="/courses" className="btn btn-outline btn-lg">
                Explore Courses
              </Link>
              <Link to="/quizzes" className="btn btn-secondary btn-lg">
                Quiz Library
              </Link>
              <Link to="/live" className="btn btn-ghost btn-lg" style={{ border: '1px solid var(--border-strong)' }}>
                <Radio size={18} /> Live Quiz
              </Link>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '2rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={17} color="#6EE7B7" /> Instant Automated Grading
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={17} color="#C6A8FF" /> Real-Time Live PIN Battles
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={17} color="#FFBFA3" /> Role-Based Portals
              </span>
            </div>
          </div>

          {/* Visual SaaS Preview Card */}
          <div className="hero-preview-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem' }}>
              <span className="badge badge-blue">Live Assessment Preview</span>
              <span className="timer-pill" style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}>
                <Clock size={14} /> 09:42
              </span>
            </div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.9rem' }}>
              Q2. Which hook manages side effects like fetching data in React?
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.2rem' }}>
              {['useState', 'useEffect', 'useRef', 'useMemo'].map((opt, idx) => (
                <div
                  key={opt}
                  style={{
                    padding: '0.7rem 0.9rem',
                    borderRadius: '10px',
                    border: idx === 1 ? '1.5px solid #C6A8FF' : '1px solid var(--border)',
                    background: idx === 1 ? 'rgba(198, 168, 255, 0.16)' : 'rgba(33, 23, 46, 0.55)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.92rem',
                    fontWeight: idx === 1 ? 600 : 500,
                    color: 'var(--text)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '7px',
                        background: idx === 1 ? 'var(--gradient-brand)' : 'rgba(255,255,255,0.08)',
                        color: idx === 1 ? '#21172E' : 'var(--highlight)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 700,
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    {opt}
                  </span>
                  {idx === 1 && <CheckCircle2 size={18} color="#C6A8FF" />}
                </div>
              ))}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '0.85rem',
                borderTop: '1px solid var(--border)',
                fontSize: '0.84rem',
                color: 'var(--muted)',
              }}
            >
              <span>Auto-evaluated on submission</span>
              <span style={{ color: '#FFBFA3', fontWeight: 700 }}>+2 Marks</span>
            </div>
          </div>
        </div>
      </section>

      {/* Programming Courses Showcase */}
      <section className="section" style={{ background: 'rgba(48, 33, 63, 0.28)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <span className="badge badge-purple">Core Programming Tracks</span>
            <h2>Master Java, Python, C & C++ Step by Step</h2>
            <p className="text-muted">
              Structured Beginner, Intermediate, and Advanced chapters paired with interactive practice quizzes and real-time progress tracking.
            </p>
          </div>

          <div className="grid-4">
            {[
              { title: 'Java', slug: 'java', iconKey: 'java', desc: 'OOP, JVM internals, Collections, Streams & Concurrency.' },
              { title: 'Python', slug: 'python', iconKey: 'python', desc: 'Core syntax, comprehensions, OOP, decorators & generators.' },
              { title: 'C', slug: 'c', iconKey: 'c', desc: 'Pointers, dynamic memory, structs & systems foundations.' },
              { title: 'C++', slug: 'cpp', iconKey: 'cpp', desc: 'Modern C++17/20, STL containers, templates & RAII.' },
            ].map((c) => (
              <Link key={c.slug} to={`/courses/${c.slug}`} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', padding: '1rem' }}>
                <CourseIllustration iconKey={c.iconKey} compact />
                <div style={{ padding: '0.25rem 0.25rem 0' }}>
                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.35rem' }}>{c.title}</h3>
                  <p className="text-sm text-muted">{c.desc}</p>
                </div>
                <span className="text-xs" style={{ color: 'var(--primary)', fontWeight: 700, marginTop: 'auto', padding: '0 0.25rem' }}>
                  Beginner • Intermediate • Advanced →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Platform Features</span>
            <h2>Everything Needed for Modern Digital Assessment</h2>
            <p className="text-muted">
              Built for universities, colleges, and study groups to eliminate manual grading bottlenecks and make learning measurable.
            </p>
          </div>

          <div className="grid-3">
            {[
              {
                icon: Zap,
                title: 'Instant Evaluation & Feedback',
                desc: 'Students receive exact marks, percentages, and detailed question-by-question answer reviews the moment they submit.',
              },
              {
                icon: Clock,
                title: 'Timed Quizzes & Auto-Submit',
                desc: 'Built-in countdown timer, quick question palette navigation, and reliable auto-submission when time runs out.',
              },
              {
                icon: Radio,
                title: 'Real-Time Live Quiz Battles',
                desc: 'Hosts generate a 6-digit PIN powered by Socket.IO so students can compete live with synchronized timers and rankings.',
              },
              {
                icon: BarChart3,
                title: 'Learning Progress Tracking',
                desc: 'Students monitor subject-wise mastery and past attempts while hosts inspect participation and average scores.',
              },
              {
                icon: Trophy,
                title: 'Global & Quiz Leaderboards',
                desc: 'Motivate healthy competition with dynamic rankings sorted by marks, accuracy, and completion speed.',
              },
              {
                icon: ShieldCheck,
                title: 'Secure Role-Based Access',
                desc: 'Dedicated dashboards for Students, Hosts, and Admins with JWT auth and server-side score calculation.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="card card-hover">
                  <div className="icon-box">
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>{feat.title}</h3>
                  <p className="text-sm text-muted">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section" style={{ background: 'rgba(48, 33, 63, 0.28)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-header">
            <span className="badge badge-purple">How It Works</span>
            <h2>From Quiz Creation to Real-Time Insights in 4 Steps</h2>
          </div>

          <div className="grid-4">
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a Student or Host (Educator) to unlock your personalized dashboard.' },
              { step: '02', title: 'Build or Discover', desc: 'Hosts craft MCQs with marks and difficulty; students filter the Quiz Library by subject.' },
              { step: '03', title: 'Attempt or Compete', desc: 'Take timed self-paced quizzes or join a live classroom session using a 6-digit PIN.' },
              { step: '04', title: 'Review & Rank Up', desc: 'Inspect instant answer explanations, track progress bars, and climb the Leaderboard.' },
            ].map((item) => (
              <div key={item.step} className="card">
                <div
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: '1.6rem',
                    fontWeight: 800,
                    marginBottom: '0.65rem',
                  }}
                  className="gradient-text"
                >
                  {item.step}
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: '0.45rem' }}>{item.title}</h3>
                <p className="text-sm text-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-blue">Who It Helps</span>
            <h2>Designed for Every Role in the Classroom</h2>
          </div>

          <div className="grid-3">
            <div className="card card-hover">
              <div className="icon-box" style={{ background: 'rgba(198, 168, 255, 0.16)', color: '#C6A8FF' }}>
                <GraduationCap size={24} />
              </div>
              <h3 style={{ marginBottom: '0.6rem' }}>For Students</h3>
              <p className="text-sm text-muted" style={{ marginBottom: '0.9rem' }}>
                Practice anytime, receive immediate feedback without waiting days for paper grading, and track subject improvement over time.
              </p>
              <Link to="/register" className="text-sm" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                Start Learning →
              </Link>
            </div>

            <div className="card card-hover">
              <div className="icon-box" style={{ background: 'rgba(255, 191, 163, 0.16)', color: '#FFBFA3' }}>
                <Presentation size={24} />
              </div>
              <h3 style={{ marginBottom: '0.6rem' }}>For Hosts & Educators</h3>
              <p className="text-sm text-muted" style={{ marginBottom: '0.9rem' }}>
                Create reusable digital question banks, set marks and difficulty, host live quizzes, and review class performance effortlessly.
              </p>
              <Link to="/register" className="text-sm" style={{ color: 'var(--secondary)', fontWeight: 600 }}>
                Create Quizzes →
              </Link>
            </div>

            <div className="card card-hover">
              <div className="icon-box" style={{ background: 'rgba(110, 231, 183, 0.14)', color: '#6EE7B7' }}>
                <Building2 size={24} />
              </div>
              <h3 style={{ marginBottom: '0.6rem' }}>For Administrators</h3>
              <p className="text-sm text-muted" style={{ marginBottom: '0.9rem' }}>
                Monitor platform activity, manage student and educator accounts, and oversee published quizzes from one central console.
              </p>
              <Link to="/login" className="text-sm" style={{ color: '#6EE7B7', fontWeight: 600 }}>
                Admin Portal →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section style={{ paddingBottom: '4.5rem' }}>
        <div className="container">
          <div
            className="card"
            style={{
              background: 'linear-gradient(135deg, rgba(198, 168, 255, 0.22) 0%, rgba(255, 191, 163, 0.2) 100%)',
              borderRadius: '24px',
              padding: '3rem 2rem',
              textAlign: 'center',
              borderColor: 'rgba(198, 168, 255, 0.36)',
              boxShadow: 'var(--shadow-lg)',
            }}
          >
            <h2 style={{ color: '#F8F4FF', fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginBottom: '0.75rem' }}>
              Ready to Make Learning Interactive?
            </h2>
            <p style={{ color: 'var(--highlight)', maxWidth: '580px', margin: '0 auto 1.75rem' }}>
              Create your Quizify account in seconds or jump straight into an interactive assessment from our Quiz Library.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Now
              </Link>
              <Link to="/quizzes" className="btn btn-outline btn-lg">
                Explore Quizzes
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
