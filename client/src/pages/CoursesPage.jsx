import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Layers, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import { courseAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CourseIllustration from '../components/CourseIllustration';
import ProgressRing from '../components/ProgressRing';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CoursesPage() {
  const { isAuthenticated, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [enrollingId, setEnrollingId] = useState(null);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseAPI.list();
      setCourses(res.data.courses || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load programming courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, [isAuthenticated]);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      await courseAPI.enroll(courseId, 'enroll');
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to enroll in course.');
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading programming courses..." />;

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.6rem' }}>
          <BookOpen size={14} /> Programming Tracks
        </span>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.35rem)', marginBottom: '0.4rem' }}>
          Programming Courses
        </h1>
        <p className="text-muted" style={{ maxWidth: '680px' }}>
          Master Java, Python, C, and C++ across Beginner, Intermediate, and Advanced levels with structured chapters and practice quizzes.
        </p>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {courses.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>No programming courses published yet</h3>
          <p className="text-muted text-sm">Check back soon or ask an administrator to publish courses.</p>
        </div>
      ) : (
        <div className="grid-2">
          {courses.map((course) => {
            const pct = course.progress?.progressPercentage || 0;
            return (
              <div key={course._id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1.2rem' }}>
                <CourseIllustration iconKey={course.iconKey} />

                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '1rem' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                      <h2 style={{ fontSize: '1.35rem' }}>{course.title}</h2>
                      {course.enrolled && (
                        <span className="badge badge-easy">
                          <CheckCircle2 size={13} /> Enrolled
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted" style={{ marginTop: '0.35rem' }}>
                      {course.description}
                    </p>
                  </div>
                  {isAuthenticated && user?.role === 'student' && (
                    <ProgressRing percentage={pct} size={66} strokeWidth={6} />
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {(course.levels || []).map((lvl) => (
                    <span key={lvl.name} className="badge badge-blue">
                      {lvl.name}
                    </span>
                  ))}
                  <span className="badge badge-purple">
                    <Layers size={13} /> {course.topicCount || 0} Topics • {course.lessonCount || 0} Lessons
                  </span>
                  <span className="badge badge-neutral">
                    {course.quizCount || 0} Practice Quizzes
                  </span>
                </div>

                {isAuthenticated && user?.role === 'student' && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.35rem', flexWrap: 'wrap', gap: '0.4rem' }}>
                      <span style={{ fontWeight: 600 }}>Your Course Progress</span>
                      <span className="text-muted">
                        {course.progress?.completedLessonsCount || 0}/{course.progress?.totalLessonsCount || 0} lessons •{' '}
                        {course.progress?.completedQuizzesCount || 0}/{course.progress?.totalQuizzesCount || 0} quizzes ({pct}%)
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '0.5rem', gap: '0.75rem' }}>
                  <Link to={`/courses/${course.slug || course._id}`} className="btn btn-primary btn-sm">
                    Explore Topics & Quizzes <ArrowRight size={15} />
                  </Link>
                  {isAuthenticated && user?.role === 'student' && !course.enrolled && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={enrollingId === course._id}
                      onClick={() => handleEnroll(course._id)}
                    >
                      {enrollingId === course._id ? 'Enrolling...' : '+ Add to My Courses'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
