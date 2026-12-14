import { useEffect, useState } from 'react';
import { Search, Filter, BookOpen, AlertCircle } from 'lucide-react';
import { courseAPI, quizAPI } from '../services/api';
import QuizCard from '../components/QuizCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function QuizLibraryPage() {
  const [quizzes, setQuizzes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [course, setCourse] = useState('All');
  const [level, setLevel] = useState('All');
  const [subject, setSubject] = useState('All');
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');

  useEffect(() => {
    courseAPI.list().then((res) => setCourses(res.data.courses || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const fetchQuizzes = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await quizAPI.list({
          q: search || undefined,
          course,
          level,
          subject,
          category,
          difficulty,
        });
        if (!active) return;
        setQuizzes(res.data.quizzes || []);
        setSubjects(res.data.filters?.subjects || []);
        setCategories(res.data.filters?.categories || []);
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load quizzes.');
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = setTimeout(fetchQuizzes, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, course, level, subject, category, difficulty]);

  const clearFilters = () => {
    setSearch('');
    setCourse('All');
    setLevel('All');
    setSubject('All');
    setCategory('All');
    setDifficulty('All');
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.25rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge badge-blue" style={{ marginBottom: '0.6rem' }}>
          <BookOpen size={14} /> Quiz Library
        </span>
        <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)', marginBottom: '0.4rem' }}>
          Explore Interactive Quizzes
        </h1>
        <p className="text-muted">
          Search by topic, filter by subject, category, or difficulty, and start practicing right away.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="card" style={{ marginBottom: '2rem', padding: '1.15rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '0.85rem',
            alignItems: 'center',
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search
              size={17}
              style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: '2.45rem' }}
              placeholder="Search quizzes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select className="select" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="All">All Courses</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>{c.title}</option>
            ))}
          </select>

          <select className="select" value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>

          <select className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
            <option value="All">All Subjects</option>
            {subjects.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select className="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select className="select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading available quizzes..." />
      ) : quizzes.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
          <Filter size={36} color="var(--muted)" style={{ marginBottom: '0.75rem' }} />
          <h3>No matching quizzes found</h3>
          <p className="text-muted text-sm" style={{ margin: '0.45rem 0 1.25rem' }}>
            Try adjusting your search keywords or clearing active filters.
          </p>
          <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {quizzes.map((quiz) => (
            <QuizCard key={quiz._id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  );
}
