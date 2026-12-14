import { useEffect, useState } from 'react';
import {
  PlusCircle,
  Edit3,
  Trash2,
  Layers,
  X,
  Plus,
  AlertCircle,
  GraduationCap,
} from 'lucide-react';
import { courseAPI } from '../services/api';
import CourseIcon from '../components/CourseIcon';
import LoadingSpinner from '../components/LoadingSpinner';

const BLANK_COURSE = {
  title: '',
  description: '',
  iconKey: 'code',
  isPublished: true,
};

const BLANK_TOPIC = {
  title: '',
  level: 'Beginner',
  summary: '',
  chapters: [{ title: '', contentSummary: '', durationMinutes: 15 }],
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Course modal state
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [courseForm, setCourseForm] = useState(BLANK_COURSE);
  const [savingCourse, setSavingCourse] = useState(false);

  // Topics manager modal state
  const [topicCourse, setTopicCourse] = useState(null);
  const [topicForm, setTopicForm] = useState(BLANK_TOPIC);
  const [editingTopicId, setEditingTopicId] = useState(null);
  const [savingTopic, setSavingTopic] = useState(false);

  const loadCourses = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await courseAPI.list({ all: 'true' });
      const list = res.data.courses || [];
      setCourses(list);
      if (topicCourse) {
        const refreshed = list.find((c) => c._id === topicCourse._id);
        if (refreshed) setTopicCourse(refreshed);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load courses.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const openCreateCourse = () => {
    setEditingCourseId(null);
    setCourseForm(BLANK_COURSE);
    setShowCourseModal(true);
  };

  const openEditCourse = (c) => {
    setEditingCourseId(c._id);
    setCourseForm({
      title: c.title,
      description: c.description,
      iconKey: c.iconKey || 'code',
      isPublished: c.isPublished,
    });
    setShowCourseModal(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setSavingCourse(true);
    setError('');
    try {
      if (editingCourseId) {
        await courseAPI.update(editingCourseId, courseForm);
      } else {
        await courseAPI.create(courseForm);
      }
      setShowCourseModal(false);
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course.');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (c) => {
    if (!window.confirm(`Delete course "${c.title}"? Quizzes linked to this course will become standalone.`)) {
      return;
    }
    try {
      await courseAPI.remove(c._id);
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course.');
    }
  };

  const openTopicsManager = (c) => {
    setTopicCourse(c);
    setEditingTopicId(null);
    setTopicForm(BLANK_TOPIC);
  };

  const startEditTopic = (t) => {
    setEditingTopicId(t._id);
    setTopicForm({
      title: t.title,
      level: t.level,
      summary: t.summary || '',
      chapters:
        t.chapters && t.chapters.length > 0
          ? t.chapters.map((ch) => ({ ...ch }))
          : [{ title: '', contentSummary: '', durationMinutes: 15 }],
    });
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    if (!topicCourse) return;
    setSavingTopic(true);
    setError('');
    try {
      if (editingTopicId) {
        await courseAPI.updateTopic(topicCourse._id, editingTopicId, topicForm);
      } else {
        await courseAPI.addTopic(topicCourse._id, topicForm);
      }
      setEditingTopicId(null);
      setTopicForm(BLANK_TOPIC);
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save topic.');
    } finally {
      setSavingTopic(false);
    }
  };

  const handleDeleteTopic = async (topicId) => {
    if (!topicCourse || !window.confirm('Remove this topic from the course?')) return;
    try {
      await courseAPI.deleteTopic(topicCourse._id, topicId);
      await loadCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete topic.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading courses..." />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '0.4rem' }}>
            <GraduationCap size={14} /> Curriculum Administration
          </span>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '0.25rem' }}>Manage Programming Courses & Topics</h1>
          <p className="text-muted text-sm">Add, edit, or remove courses and organize Beginner, Intermediate, and Advanced topics.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateCourse}>
          <PlusCircle size={17} /> Add New Course
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="grid-2">
        {courses.map((c) => (
          <div key={c._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <CourseIcon iconKey={c.iconKey} size={50} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <h2 style={{ fontSize: '1.25rem' }}>{c.title}</h2>
                  <span className={`badge ${c.isPublished ? 'badge-easy' : 'badge-neutral'}`}>
                    {c.isPublished ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <p className="text-sm text-muted" style={{ marginTop: '0.3rem' }}>{c.description}</p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-blue">{c.topics?.length || 0} Topics</span>
              <span className="badge badge-purple">{c.quizCount || 0} Linked Quizzes</span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => openTopicsManager(c)}>
                <Layers size={14} /> Manage Topics
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditCourse(c)}>
                <Edit3 size={14} /> Edit Course
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteCourse(c)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Course Modal */}
      {showCourseModal && (
        <div className="modal-backdrop">
          <div className="modal-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem' }}>{editingCourseId ? 'Edit Course' : 'Add New Course'}</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowCourseModal(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCourse}>
              <div className="form-group">
                <label className="form-label">Course Title</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g., Java, Python, TypeScript"
                  value={courseForm.title}
                  onChange={(e) => setCourseForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="textarea"
                  placeholder="Describe the programming course curriculum..."
                  value={courseForm.description}
                  onChange={(e) => setCourseForm((f) => ({ ...f, description: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Course Icon Style</label>
                <select
                  className="select"
                  value={courseForm.iconKey}
                  onChange={(e) => setCourseForm((f) => ({ ...f, iconKey: e.target.value }))}
                >
                  <option value="java">Java</option>
                  <option value="python">Python</option>
                  <option value="c">C</option>
                  <option value="cpp">C++</option>
                  <option value="code">General Programming (&lt;/&gt;)</option>
                </select>
              </div>

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                <input
                  type="checkbox"
                  checked={courseForm.isPublished}
                  onChange={(e) => setCourseForm((f) => ({ ...f, isPublished: e.target.checked }))}
                />
                Published to Students
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowCourseModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingCourse}>
                  {savingCourse ? 'Saving...' : 'Save Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Topics Modal */}
      {topicCourse && (
        <div className="modal-backdrop">
          <div className="modal-box" style={{ maxWidth: '680px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.25rem' }}>{topicCourse.title} — Topics & Chapters</h3>
                <p className="text-xs text-muted">Manage programming curriculum topics</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTopicCourse(null)}>
                <X size={18} />
              </button>
            </div>

            {/* Existing Topics */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginBottom: '1.35rem' }}>
              {(topicCourse.topics || []).length === 0 ? (
                <p className="text-sm text-muted">No topics added yet.</p>
              ) : (
                topicCourse.topics.map((t) => (
                  <div
                    key={t._id}
                    style={{
                      padding: '0.75rem 0.9rem',
                      borderRadius: '12px',
                      background: 'rgba(33, 23, 46, 0.55)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.94rem' }}>
                        {t.title} <span className="badge badge-blue" style={{ marginLeft: '0.35rem' }}>{t.level}</span>
                      </div>
                      <div className="text-xs text-muted">{t.chapters?.length || 0} chapters</div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => startEditTopic(t)}>
                        <Edit3 size={13} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteTopic(t._id)}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add / Edit Topic Form */}
            <form onSubmit={handleSaveTopic} style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
              <h4 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>
                {editingTopicId ? 'Edit Topic' : 'Add New Topic'}
              </h4>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Topic Title</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g., Exception Handling"
                    value={topicForm.title}
                    onChange={(e) => setTopicForm((f) => ({ ...f, title: e.target.value }))}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Level</label>
                  <select
                    className="select"
                    value={topicForm.level}
                    onChange={(e) => setTopicForm((f) => ({ ...f, level: e.target.value }))}
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Topic Summary</label>
                <input
                  type="text"
                  className="input"
                  placeholder="Brief overview of what students learn"
                  value={topicForm.summary}
                  onChange={(e) => setTopicForm((f) => ({ ...f, summary: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Chapters</label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      setTopicForm((f) => ({
                        ...f,
                        chapters: [...f.chapters, { title: '', contentSummary: '', durationMinutes: 15 }],
                      }))
                    }
                  >
                    <Plus size={14} /> Add Chapter
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {topicForm.chapters.map((ch, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '0.45rem' }}>
                      <input
                        type="text"
                        className="input"
                        placeholder="Chapter title"
                        value={ch.title}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            chapters: f.chapters.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item)),
                          }))
                        }
                      />
                      <input
                        type="text"
                        className="input"
                        placeholder="Summary"
                        value={ch.contentSummary}
                        onChange={(e) =>
                          setTopicForm((f) => ({
                            ...f,
                            chapters: f.chapters.map((item, i) =>
                              i === idx ? { ...item, contentSummary: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      {topicForm.chapters.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            setTopicForm((f) => ({
                              ...f,
                              chapters: f.chapters.filter((_, i) => i !== idx),
                            }))
                          }
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
                {editingTopicId && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => {
                      setEditingTopicId(null);
                      setTopicForm(BLANK_TOPIC);
                    }}
                  >
                    Cancel Edit
                  </button>
                )}
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingTopic}>
                  {savingTopic ? 'Saving...' : editingTopicId ? 'Update Topic' : 'Add Topic'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
