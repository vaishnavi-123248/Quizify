import { Link } from 'react-router-dom';
import { Clock, HelpCircle, Award, ArrowRight, User as UserIcon } from 'lucide-react';

const difficultyBadgeClass = (diff) => {
  if (diff === 'Easy') return 'badge badge-easy';
  if (diff === 'Hard') return 'badge badge-hard';
  return 'badge badge-medium';
};

export default function QuizCard({ quiz }) {
  const questionCount = quiz.questionCount ?? quiz.questions?.length ?? 0;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.85rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          {quiz.course?.title ? (
            <span className="badge badge-plum">{quiz.course.title}</span>
          ) : (
            <span className="badge badge-blue">{quiz.subject}</span>
          )}
          <span className="badge badge-purple">{quiz.level || quiz.category}</span>
        </div>
        <span className={difficultyBadgeClass(quiz.difficulty)}>{quiz.difficulty}</span>
      </div>

      <h3 style={{ fontSize: '1.15rem', marginBottom: '0.55rem' }}>{quiz.title}</h3>
      <p
        className="text-sm text-muted"
        style={{
          marginBottom: '1.15rem',
          flex: 1,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {quiz.description}
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.5rem',
          padding: '0.75rem',
          borderRadius: '10px',
          background: 'var(--surface-subtle)',
          fontSize: '0.8rem',
          fontWeight: 600,
          color: 'var(--text-secondary)',
          marginBottom: '1rem',
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <HelpCircle size={14} color="#6D28D9" /> {questionCount} Qs
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Clock size={14} color="#EA7B52" /> {quiz.durationMinutes} min
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <Award size={14} color="#059669" /> {quiz.totalMarks} pts
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <span className="text-xs text-muted" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
          <UserIcon size={13} /> {quiz.host?.name || 'Educator'}
        </span>
        <Link to={`/quizzes/${quiz._id}`} className="btn btn-primary btn-sm">
          View Quiz <ArrowRight size={15} />
        </Link>
      </div>
    </div>
  );
}
