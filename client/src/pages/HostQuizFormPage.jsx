import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { courseAPI, quizAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const MAX_QUESTIONS = 20;

const createBlankQuestion = () => ({
  questionText: '',
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  marks: 2,
  explanation: '',
});

export default function HostQuizFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const backPath = isAdminRoute ? '/admin/quizzes' : '/host/dashboard';

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [courseId, setCourseId] = useState('');
  const [level, setLevel] = useState('Beginner');
  const [topicTitle, setTopicTitle] = useState('');
  const [subject, setSubject] = useState('Programming');
  const [category, setCategory] = useState('Practice');
  const [difficulty, setDifficulty] = useState('Medium');
  const [durationMinutes, setDurationMinutes] = useState(10);
  const [isPublished, setIsPublished] = useState(true);
  const [questions, setQuestions] = useState([createBlankQuestion()]);

  useEffect(() => {
    courseAPI.list({ all: 'true' }).then((res) => setCourses(res.data.courses || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    const loadQuiz = async () => {
      try {
        const res = await quizAPI.getById(id, { mode: 'manage' });
        const q = res.data.quiz;
        setTitle(q.title);
        setDescription(q.description);
        setCourseId(q.course?._id || q.course || '');
        setLevel(q.level || 'Beginner');
        setTopicTitle(q.topicTitle || '');
        setSubject(q.subject);
        setCategory(q.category);
        setDifficulty(q.difficulty);
        setDurationMinutes(q.durationMinutes);
        setIsPublished(q.isPublished);
        setQuestions(
          q.questions.map((item) => ({
            _id: item._id,
            questionText: item.questionText,
            options: [...item.options],
            correctOptionIndex: item.correctOptionIndex,
            marks: item.marks,
            explanation: item.explanation || '',
          }))
        );
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load quiz for editing.');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [id, isEdit]);

  const handleCourseChange = (val) => {
    setCourseId(val);
    const chosen = courses.find((c) => c._id === val);
    if (chosen) {
      setSubject(chosen.title);
      setTopicTitle('');
    }
  };

  const updateQuestion = (index, field, value) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? { ...q, [field]: value } : q)));
  };

  const updateOption = (qIndex, optIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const nextOpts = [...q.options];
        nextOpts[optIndex] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const addQuestion = () => {
    if (questions.length >= MAX_QUESTIONS) {
      setError(`Maximum limit reached: a quiz cannot exceed ${MAX_QUESTIONS} questions.`);
      return;
    }
    setError('');
    setQuestions((prev) => [...prev, createBlankQuestion()]);
  };

  const removeQuestion = (index) => {
    if (questions.length <= 1) {
      setError('A quiz must have at least 1 question.');
      return;
    }
    setError('');
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const validateClientForm = () => {
    if (title.trim().length < 3) return 'Quiz title must be at least 3 characters.';
    if (description.trim().length < 5) return 'Quiz description must be at least 5 characters.';
    if (!subject.trim()) return 'Subject is required.';
    if (!category.trim()) return 'Category is required.';
    if (Number(durationMinutes) < 1 || Number(durationMinutes) > 180) {
      return 'Duration must be between 1 and 180 minutes.';
    }
    if (questions.length < 1) return 'At least 1 question is required.';
    if (questions.length > MAX_QUESTIONS) return `A quiz cannot exceed ${MAX_QUESTIONS} questions.`;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim() || q.questionText.trim().length < 3) {
        return `Question ${i + 1}: question text must be at least 3 characters.`;
      }
      if (q.options.some((o) => !String(o || '').trim())) {
        return `Question ${i + 1}: all 4 answer options are required.`;
      }
      if (![0, 1, 2, 3].includes(Number(q.correctOptionIndex))) {
        return `Question ${i + 1}: please select a correct answer.`;
      }
      if (Number(q.marks) < 1) {
        return `Question ${i + 1}: marks must be at least 1.`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErr = validateClientForm();
    if (validationErr) {
      setError(validationErr);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setError('');
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        course: courseId || null,
        level,
        topicTitle,
        subject,
        category,
        difficulty,
        durationMinutes: Number(durationMinutes),
        isPublished,
        questions: questions.map((q) => ({
          ...(q._id ? { _id: q._id } : {}),
          questionText: q.questionText,
          options: q.options,
          correctOptionIndex: Number(q.correctOptionIndex),
          marks: Number(q.marks),
          explanation: q.explanation,
        })),
      };

      if (isEdit) {
        await quizAPI.update(id, payload);
      } else {
        await quizAPI.create(payload);
      }
      navigate(backPath);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save quiz. Verify all fields.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading quiz editor..." />;

  const selectedCourse = courses.find((c) => c._id === courseId);
  const totalMarks = questions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  const atLimit = questions.length >= MAX_QUESTIONS;

  return (
    <div style={{ maxWidth: '940px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <Link to={backPath} className="btn btn-ghost btn-sm" style={{ marginBottom: '0.4rem' }}>
            <ArrowLeft size={16} /> Back
          </Link>
          <h1 style={{ fontSize: '1.65rem' }}>{isEdit ? 'Edit Quiz' : 'Create New Quiz'}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <span className={`badge ${atLimit ? 'badge-hard' : 'badge-blue'}`} style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>
            {questions.length} / {MAX_QUESTIONS} Questions
          </span>
          <span className="badge badge-purple" style={{ fontSize: '0.85rem', padding: '0.45rem 0.9rem' }}>
            {totalMarks} Total Marks
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>Quiz Details & Course Mapping</h2>

          <div className="form-group">
            <label className="form-label" htmlFor="q-title">Quiz Title</label>
            <input
              id="q-title"
              type="text"
              className="input"
              placeholder="e.g., Java OOP & Interfaces Practice"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="q-desc">Description</label>
            <textarea
              id="q-desc"
              className="textarea"
              placeholder="Briefly describe what topics and skills this quiz assesses..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid-3" style={{ marginBottom: '0.25rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="q-course">Programming Course (Optional)</label>
              <select
                id="q-course"
                className="select"
                value={courseId}
                onChange={(e) => handleCourseChange(e.target.value)}
              >
                <option value="">General / Standalone Quiz</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="q-level">Course Level</label>
              <select
                id="q-level"
                className="select"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="q-topic">Topic (Optional)</label>
              {selectedCourse?.topics?.length > 0 ? (
                <select
                  id="q-topic"
                  className="select"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                >
                  <option value="">All / General Course Topic</option>
                  {selectedCourse.topics.map((t) => (
                    <option key={t._id} value={t.title}>{t.title} ({t.level})</option>
                  ))}
                </select>
              ) : (
                <input
                  id="q-topic"
                  type="text"
                  className="input"
                  placeholder="e.g., Pointers & Memory"
                  value={topicTitle}
                  onChange={(e) => setTopicTitle(e.target.value)}
                />
              )}
            </div>
          </div>

          <div className="grid-4">
            <div className="form-group">
              <label className="form-label" htmlFor="q-subj">Subject</label>
              <input
                id="q-subj"
                type="text"
                className="input"
                placeholder="Java / Python / CS"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="q-cat">Category</label>
              <input
                id="q-cat"
                type="text"
                className="input"
                placeholder="Programming"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="q-diff">Difficulty</label>
              <select
                id="q-diff"
                className="select"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="q-dur">Duration (Minutes)</label>
              <input
                id="q-dur"
                type="number"
                min={1}
                max={180}
                className="input"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                required
              />
            </div>
          </div>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 500 }}>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            Available / Published to Students
          </label>
        </div>

        {/* Questions Builder */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>Questions ({questions.length} / {MAX_QUESTIONS})</h2>
            <p className="text-xs text-muted">Minimum 1 question, maximum {MAX_QUESTIONS} questions per quiz.</p>
          </div>
          <button
            type="button"
            onClick={addQuestion}
            className="btn btn-secondary btn-sm"
            title={atLimit ? `Maximum ${MAX_QUESTIONS} questions allowed` : 'Add Question'}
          >
            <Plus size={16} /> {atLimit ? 'Limit Reached (20/20)' : 'Add Question'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '1.75rem' }}>
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className="badge badge-blue">Question {qIdx + 1}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <label className="text-xs text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    Marks:
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className="input"
                      style={{ width: '74px', padding: '0.35rem 0.55rem' }}
                      value={q.marks}
                      onChange={(e) => updateQuestion(qIdx, 'marks', e.target.value)}
                      required
                    />
                  </label>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => removeQuestion(qIdx)}
                      title="Remove Question"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Question Text</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Enter your multiple-choice question..."
                  value={q.questionText}
                  onChange={(e) => updateQuestion(qIdx, 'questionText', e.target.value)}
                  required
                />
              </div>

              <div className="grid-2" style={{ gap: '0.85rem', marginBottom: '1rem' }}>
                {q.options.map((opt, optIdx) => {
                  const isCorrect = Number(q.correctOptionIndex) === optIdx;
                  return (
                    <div
                      key={optIdx}
                      style={{
                        padding: '0.65rem',
                        borderRadius: '12px',
                        border: isCorrect ? '2px solid #6EE7B7' : '1px solid var(--border)',
                        background: isCorrect ? 'rgba(16, 185, 129, 0.14)' : 'rgba(33, 23, 46, 0.45)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <span className="text-xs" style={{ fontWeight: 700 }}>
                          Option {String.fromCharCode(65 + optIdx)}
                        </span>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.76rem', fontWeight: 600, cursor: 'pointer', color: isCorrect ? '#6EE7B7' : 'var(--muted)' }}>
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={isCorrect}
                            onChange={() => updateQuestion(qIdx, 'correctOptionIndex', optIdx)}
                          />
                          {isCorrect ? (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                              <CheckCircle2 size={13} /> Correct
                            </span>
                          ) : (
                            'Mark Correct'
                          )}
                        </label>
                      </div>
                      <input
                        type="text"
                        className="input"
                        placeholder={`Option ${String.fromCharCode(65 + optIdx)} text`}
                        value={opt}
                        onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                        required
                      />
                    </div>
                  );
                })}
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Answer Explanation (Optional)</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Shown to students after submission during answer review"
                  value={q.explanation}
                  onChange={(e) => updateQuestion(qIdx, 'explanation', e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={addQuestion} className="btn btn-outline">
            <Plus size={17} /> {atLimit ? 'Max 20 Questions Reached' : 'Add Another Question'}
          </button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} />
            {saving ? 'Saving Quiz...' : isEdit ? 'Update Quiz' : 'Save & Publish Quiz'}
          </button>
        </div>
      </form>
    </div>
  );
}
