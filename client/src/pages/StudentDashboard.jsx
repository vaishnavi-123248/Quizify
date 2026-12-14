import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  TrendingUp,
  Award,
  BookOpen,
  ArrowRight,
  Radio,
  AlertCircle,
  GraduationCap,
  Flame,
  Medal,
  Lock,
  Sparkles,
} from 'lucide-react';
import { attemptAPI, courseAPI, quizAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import QuizCard from '../components/QuizCard';
import CourseIllustration from '../components/CourseIllustration';
import ProgressRing from '../components/ProgressRing';
import ScoreChart from '../components/ScoreChart';
import LoadingSpinner from '../components/LoadingSpinner';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [allQuizzes, setAllQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [attemptsRes, coursesRes, quizzesRes] = await Promise.all([
          attemptAPI.myAttempts(),
          courseAPI.list(),
          quizAPI.list(),
        ]);
        setData(attemptsRes.data);
        setCourses(coursesRes.data.courses || []);
        setAllQuizzes(quizzesRes.data.quizzes || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load student dashboard.');
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) return <LoadingSpinner label="Loading your personal learning dashboard..." />;

  const stats = data?.stats || { totalAttempts: 0, completedQuizzesCount: 0, averageScore: 0, bestScore: 0 };
  const attempts = data?.attempts || [];
  const streaks = data?.streaks || { currentStreakDays: 0, longestStreakDays: 0, activeDaysTotal: 0, weeklyActivity: [] };
  const achievements = data?.achievements || [];
  const difficultyBreakdown = data?.difficultyBreakdown || [];
  const completedSet = new Set(data?.completedQuizIds || []);

  const myCourses = courses.filter((c) => c.enrolled);
  const displayCourses = myCourses.length > 0 ? myCourses : courses.slice(0, 4);

  const courseCompletionPct =
    allQuizzes.length > 0 ? Math.round((completedSet.size / allQuizzes.length) * 100) : 0;

  const availableQuizzes = allQuizzes.filter((q) => !completedSet.has(q._id)).slice(0, 3);
  const completedQuizzesList = allQuizzes.filter((q) => completedSet.has(q._id));

  const chartItems = attempts
    .slice(0, 7)
    .reverse()
    .map((a) => ({
      label: a.quiz?.title?.split(' ').slice(0, 2).join(' ') || 'Quiz',
      value: a.percentage,
    }));

  return (
    <div className="animate-enter">
      {/* Welcome Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(198, 168, 255, 0.22) 0%, rgba(48, 33, 63, 0.85) 55%, rgba(255, 191, 163, 0.2) 100%)',
          borderColor: 'rgba(198, 168, 255, 0.34)',
          marginBottom: '1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          borderRadius: '22px',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div>
          <span className="badge badge-purple" style={{ marginBottom: '0.45rem' }}>
            <Sparkles size={13} /> Personal Learning Workspace
          </span>
          <h1 style={{ fontSize: '1.7rem', marginBottom: '0.35rem' }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ color: 'var(--highlight)', fontSize: '0.95rem', maxWidth: '580px' }}>
            Keep your streak alive, master Java, Python, C & C++, and track your real-time quiz & lesson progress.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/live" className="btn btn-outline btn-sm">
            <Radio size={15} /> Join Live Quiz
          </Link>
          <Link to="/courses" className="btn btn-primary btn-sm">
            Explore Courses <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <StatCard icon={CheckCircle} label="Quizzes Attempted" value={stats.totalAttempts} subtitle="Your personal attempts" accent="#6D28D9" />
        <StatCard icon={TrendingUp} label="Average Score" value={`${stats.averageScore}%`} subtitle="Across all attempts" accent="#8B5CF6" />
        <StatCard icon={Award} label="Completed Quizzes" value={completedQuizzesList.length} subtitle={`Best score: ${stats.bestScore}%`} accent="#10b981" />
        <StatCard icon={GraduationCap} label="My Courses" value={myCourses.length} subtitle={`${courses.length} tracks available`} accent="#EA7B52" />
      </div>

      {/* Progress Rings + Study Streaks Row */}
      <div className="grid-2" style={{ marginBottom: '1.75rem' }}>
        {/* Attractive Progress Rings Card */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Performance Rings</h2>
            <span className="badge badge-blue">Live Progress</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: '1rem',
              justifyItems: 'center',
            }}
          >
            <ProgressRing
              percentage={stats.averageScore}
              label="Avg Score"
              sublabel="Accuracy"
              accentFrom="#C6A8FF"
              accentTo="#FFBFA3"
            />
            <ProgressRing
              percentage={courseCompletionPct}
              label="Completion"
              sublabel={`${completedSet.size}/${allQuizzes.length} quizzes`}
              accentFrom="#9D74F7"
              accentTo="#E6D9FF"
            />
            <ProgressRing
              percentage={stats.bestScore}
              label="Best Score"
              sublabel="Peak result"
              accentFrom="#6EE7B7"
              accentTo="#C6A8FF"
            />
          </div>
        </div>

        {/* Study Streaks & 7-Day Activity */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>Learning Streak</h2>
              <p className="text-xs text-muted">Consecutive days with completed quizzes</p>
            </div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.45rem 0.9rem',
                borderRadius: '9999px',
                background: 'rgba(255, 191, 163, 0.18)',
                border: '1px solid rgba(255, 191, 163, 0.35)',
                color: '#FFBFA3',
                fontWeight: 800,
                fontSize: '0.95rem',
              }}
            >
              <Flame size={18} color="#FFBFA3" />
              {streaks.currentStreakDays} {streaks.currentStreakDays === 1 ? 'Day' : 'Days'}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gap: '0.5rem',
              marginBottom: '1rem',
            }}
          >
            {(streaks.weeklyActivity || []).map((day) => {
              const active = day.attempts > 0;
              return (
                <div
                  key={day.date}
                  className="streak-dot"
                  title={`${day.date}: ${day.attempts} attempt(s)`}
                  style={{
                    padding: '0.55rem 0.25rem',
                    borderRadius: '12px',
                    textAlign: 'center',
                    background: active ? 'var(--gradient-brand)' : 'rgba(33, 23, 46, 0.55)',
                    color: active ? '#21172E' : 'var(--muted)',
                    border: active ? 'none' : '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '0.7rem', fontWeight: 700 }}>{day.label}</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 800, marginTop: '0.2rem' }}>
                    {active ? '✓' : '·'}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)', paddingTop: '0.65rem', borderTop: '1px solid var(--border)' }}>
            <span>Longest Streak: <strong>{streaks.longestStreakDays} days</strong></span>
            <span>Active Days: <strong>{streaks.activeDaysTotal}</strong></span>
          </div>
        </div>
      </div>

      {/* Unique Illustrated Course Cards */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>
          {myCourses.length > 0 ? 'My Illustrated Courses' : 'Programming Courses'}
        </h2>
        <Link to="/courses" className="text-sm" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          View All Courses →
        </Link>
      </div>
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {displayCourses.map((course) => {
          const pct = course.progress?.progressPercentage || 0;
          return (
            <Link key={course._id} to={`/courses/${course.slug || course._id}`} className="card card-hover" style={{ padding: '0.95rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <CourseIllustration iconKey={course.iconKey} compact />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.1rem' }}>{course.title}</h3>
                  <span className="text-xs text-muted">
                    {course.progress?.completedLessonsCount || 0}/{course.progress?.totalLessonsCount || 0} lessons •{' '}
                    {course.progress?.completedQuizzesCount || 0}/{course.progress?.totalQuizzesCount || 0} quizzes
                  </span>
                </div>
                <ProgressRing percentage={pct} size={52} strokeWidth={5} />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Achievements Showcase */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Medal size={20} color="#EA7B52" /> Achievements & Milestones
          </h2>
          <span className="badge badge-purple">
            {achievements.filter((a) => a.unlocked).length} / {achievements.length} Unlocked
          </span>
        </div>
        <div className="grid-3" style={{ gap: '0.9rem' }}>
          {achievements.map((ach) => (
            <div
              key={ach.id}
              style={{
                padding: '0.9rem',
                borderRadius: '14px',
                border: ach.unlocked ? '1.5px solid rgba(255, 191, 163, 0.5)' : '1px solid var(--border)',
                background: ach.unlocked
                  ? 'linear-gradient(135deg, rgba(198, 168, 255, 0.16) 0%, rgba(255, 191, 163, 0.16) 100%)'
                  : 'rgba(33, 23, 46, 0.48)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                opacity: ach.unlocked ? 1 : 0.68,
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: ach.unlocked ? 'var(--gradient-brand)' : 'rgba(255, 255, 255, 0.06)',
                  color: ach.unlocked ? '#21172E' : 'var(--muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {ach.unlocked ? <Medal size={20} /> : <Lock size={17} />}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{ach.title}</div>
                <div className="text-xs text-muted">{ach.description}</div>
                <div className="text-xs" style={{ color: ach.unlocked ? 'var(--primary)' : 'var(--muted)', fontWeight: 600, marginTop: '0.2rem' }}>
                  {ach.unlocked ? `✓ ${ach.progressText}` : ach.progressText}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Score Analytics & Recent Quiz Results */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <ScoreChart items={chartItems} title="Score Analytics Trend" />

          <div className="card">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.85rem' }}>Accuracy by Difficulty</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {difficultyBreakdown.map((d) => (
                <div key={d.difficulty}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 600 }}>{d.difficulty}</span>
                    <span className="text-muted">
                      {d.attempts > 0 ? `${d.avgPercentage}% (${d.attempts} attempts)` : 'No attempts yet'}
                    </span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${d.avgPercentage}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.15rem' }}>Recent Quiz Results</h2>
            <Link to="/leaderboard" className="text-xs" style={{ color: 'var(--primary)', fontWeight: 600 }}>
              Leaderboard →
            </Link>
          </div>
          {attempts.length === 0 ? (
            <p className="text-sm text-muted">No quiz results yet. Attempt an available quiz below!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {attempts.slice(0, 6).map((att) => (
                <div
                  key={att._id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '12px',
                    background: 'rgba(33, 23, 46, 0.52)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{att.quiz?.title}</div>
                    <div className="text-xs text-muted">
                      {att.obtainedMarks}/{att.totalMarks} marks ({att.percentage}%) • {new Date(att.submittedAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Link to={`/results/${att._id}`} className="btn btn-outline btn-sm">
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Available & Completed Quizzes */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={20} color="var(--primary)" /> Available Quizzes
        </h2>
        <Link to="/quizzes" className="text-sm" style={{ color: 'var(--primary)', fontWeight: 600 }}>
          Full Quiz Library →
        </Link>
      </div>
      {availableQuizzes.length === 0 ? (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <p className="text-sm text-muted">
            You have completed all currently published quizzes! Explore the <Link to="/quizzes" style={{ color: 'var(--primary)', fontWeight: 600 }}>Quiz Library</Link> to practice again.
          </p>
        </div>
      ) : (
        <div className="grid-3" style={{ marginBottom: '2rem' }}>
          {availableQuizzes.map((q) => (
            <QuizCard key={q._id} quiz={q} />
          ))}
        </div>
      )}

      {completedQuizzesList.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.2rem', marginBottom: '0.85rem' }}>Completed Quizzes ({completedQuizzesList.length})</h2>
          <div className="grid-3">
            {completedQuizzesList.slice(0, 3).map((q) => (
              <QuizCard key={q._id} quiz={q} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
