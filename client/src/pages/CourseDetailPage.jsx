import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { courseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseIcon from '../components/CourseIcon';
import ProgressRing from '../components/ProgressRing';
import QuizCard from '../components/QuizCard';
import LoadingSpinner from '../components/LoadingSpinner';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function CourseDetailPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [course, setCourse] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [levelFilter, setLevelFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrolling, setEnrolling] = useState(false);
  const [togglingChapterId, setTogglingChapterId] = useState(null);

  const loadCourse = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseAPI.getById(id);
      setCourse(res.data.course);
      setQuizzes(res.data.quizzes || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load course details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourse();
  }, [id, isAuthenticated]);

  const handleEnrollToggle = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      await courseAPI.enroll(course._id, course.enrolled ? 'unenroll' : 'enroll');
      await loadCourse();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update enrollment.');
    } finally {
      setEnrolling(false);
    }
  };

  const handleToggleLesson = async (chapterId) => {
    if (!course || !isAuthenticated || user?.role !== 'student') return;
    setTogglingChapterId(chapterId);
    try {
      await courseAPI.toggleLesson(course._id, chapterId);
      await loadCourse();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update lesson progress.');
    } finally {
      setTogglingChapterId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading course curriculum..." />;

  if (error || !course) {
    return (
      <div className="container" style={{ padding: '3rem 1.25rem', maxWidth: '680px' }}>
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error || 'Course not found.'}</span>
        </div>
        <Link to="/courses" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Courses
        </Link>
      </div>
    );
  }

  const completedQuizSet = new Set(course.progress?.completedQuizIds || []);
  const completedChapterSet = new Set(course.progress?.completedChapterIds || []);
  const filteredTopics = (course.topics || []).filter(
    (t) => levelFilter === 'All' || t.level === levelFilter
  );
  const filteredQuizzes = quizzes.filter(
    (q) => levelFilter === 'All' || q.level === levelFilter
  );

  return (
    <div className="container animate-enter" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <Link to="/courses" className="btn btn-ghost btn-sm" style={{ marginBottom: '1rem' }}>
        <ArrowLeft size={16} /> Back to Courses
      </Link>

      {/* Course Header */}
      <div className="card" style={{ padding: '2rem', borderRadius: '22px', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
          <div style={{ display: 'flex', gap: '1.15rem', alignItems: 'flex-start', flex: 1, minWidth: '260px' }}>
            <CourseIcon iconKey={course.iconKey} size={64} />
            <div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                <span className="badge badge-blue">Programming Course</span>
                <span className="badge badge-purple">{course.topics?.length || 0} Topics</span>
                <span className="badge badge-neutral">{course.lessonCount || 0} Lessons</span>
                <span className="badge badge-neutral">{quizzes.length} Quizzes</span>
              </div>
              <h1 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', marginBottom: '0.5rem' }}>{course.title}</h1>
              <p className="text-muted" style={{ maxWidth: '680px' }}>{course.description}</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            {isAuthenticated && user?.role === 'student' && (
              <>
                <ProgressRing percentage={course.progress?.progressPercentage || 0} size={74} strokeWidth={7} />
                <button
                  type="button"
                  className={`btn ${course.enrolled ? 'btn-outline' : 'btn-primary'}`}
                  onClick={handleEnrollToggle}
                  disabled={enrolling}
                >
                  {enrolling
                    ? 'Updating...'
                    : course.enrolled
                    ? '✓ Enrolled in My Courses'
                    : '+ Enroll in Course'}
                </button>
              </>
            )}
          </div>
        </div>

        {isAuthenticated && user?.role === 'student' && (
          <div
            style={{
              marginTop: '1.5rem',
              padding: '1rem 1.25rem',
              borderRadius: '14px',
              background: 'rgba(33, 23, 46, 0.55)',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: '0.45rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--highlight)' }}>
                Lessons & Quizzes Progress ({course.progress?.progressPercentage || 0}%)
              </span>
              <span className="text-muted">
                Completed Lessons: <strong>{course.progress?.completedLessonsCount || 0}</strong> •
                Pending Lessons: <strong>{course.progress?.pendingLessonsCount || 0}</strong> •
                Quizzes: <strong>{course.progress?.completedQuizzesCount || 0}/{course.progress?.totalQuizzesCount || 0}</strong>
              </span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${course.progress?.progressPercentage || 0}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Level Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.75rem' }}>
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`btn btn-sm ${levelFilter === lvl ? 'btn-primary' : 'btn-outline'}`}
          >
            {lvl} Level
          </button>
        ))}
      </div>

      {/* Topics & Interactive Lessons */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={20} color="#C6A8FF" /> Curriculum Topics & Lessons
        </h2>

        {filteredTopics.length === 0 ? (
          <div className="card">
            <p className="text-sm text-muted">No topics listed for the {levelFilter} level yet.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {filteredTopics.map((topic, idx) => (
              <div key={topic._id || idx} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.12rem' }}>{topic.title}</h3>
                  <span className={`badge ${topic.level === 'Beginner' ? 'badge-easy' : topic.level === 'Advanced' ? 'badge-hard' : 'badge-medium'}`}>
                    {topic.level}
                  </span>
                </div>
                {topic.summary && <p className="text-sm text-muted" style={{ marginBottom: '0.85rem' }}>{topic.summary}</p>}

                {topic.chapters && topic.chapters.length > 0 && (
                  <div style={{ display: 'grid', gap: '0.55rem' }}>
                    {topic.chapters.map((ch, cIdx) => {
                      const isDone = completedChapterSet.has(ch._id);
                      return (
                        <div
                          key={ch._id || cIdx}
                          style={{
                            padding: '0.75rem 0.95rem',
                            borderRadius: '12px',
                            background: isDone ? 'rgba(16, 185, 129, 0.1)' : 'rgba(33, 23, 46, 0.5)',
                            border: isDone ? '1px solid rgba(110, 231, 183, 0.35)' : '1px solid var(--border)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.75rem',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            {isAuthenticated && user?.role === 'student' && (
                              <button
                                type="button"
                                onClick={() => handleToggleLesson(ch._id)}
                                disabled={togglingChapterId === ch._id}
                                className="btn btn-ghost btn-sm"
                                style={{ padding: '0.25rem', color: isDone ? '#6EE7B7' : 'var(--muted)' }}
                                title={isDone ? 'Completed (click to mark pending)' : 'Pending (click to mark completed)'}
                              >
                                {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                              </button>
                            )}
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                                Lesson {cIdx + 1}: {ch.title}
                              </div>
                              {ch.contentSummary && <div className="text-xs text-muted">{ch.contentSummary}</div>}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                            {isAuthenticated && user?.role === 'student' && (
                              <span className={`badge ${isDone ? 'badge-easy' : 'badge-neutral'}`}>
                                {isDone ? 'Completed' : 'Pending'}
                              </span>
                            )}
                            <span className="text-xs text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                              <Clock size={13} /> {ch.durationMinutes || 15} min
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Practice Quizzes */}
      <div>
        <h2 style={{ fontSize: '1.35rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <BookOpen size={20} color="#FFBFA3" /> Practice Quizzes ({filteredQuizzes.length})
        </h2>
        {filteredQuizzes.length === 0 ? (
          <div className="card">
            <p className="text-sm text-muted">No practice quizzes published for this level yet.</p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredQuizzes.map((q) => (
              <div key={q._id} style={{ position: 'relative' }}>
                {completedQuizSet.has(q._id) && (
                  <div style={{ position: 'absolute', top: '-10px', right: '14px', zIndex: 5 }}>
                    <span className="badge badge-easy">
                      <CheckCircle2 size={12} /> Completed
                    </span>
                  </div>
                )}
                <QuizCard quiz={q} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
