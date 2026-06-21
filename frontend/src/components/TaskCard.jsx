import { Calendar } from 'lucide-react';
import { format, isPast } from 'date-fns';
import PriorityBadge from './PriorityBadge';
import Avatar from './Avatar';

export default function TaskCard({ task, onClick, onDragStart }) {
  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'done';

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      onClick={onClick}
      className="cursor-pointer rounded-xl border border-mist-200 bg-white p-3.5 shadow-sm transition-shadow hover:shadow-card"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium leading-snug text-ink-900">{task.title}</h4>
      </div>

      <div className="mb-3 flex items-center gap-2">
        <PriorityBadge priority={task.priority} />
        {task.dueDate && (
          <span
            className={`inline-flex items-center gap-1 text-xs ${
              overdue ? 'font-medium text-rose-600' : 'text-ink-600'
            }`}
          >
            <Calendar size={12} />
            {format(new Date(task.dueDate), 'MMM d')}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex -space-x-2">
          {task.assignees?.slice(0, 3).map((a) => (
            <Avatar key={a._id} name={a.name} color={a.avatarColor} size={24} />
          ))}
        </div>
        {task.comments?.length > 0 && (
          <span className="text-xs text-ink-600">{task.comments.length} comments</span>
        )}
      </div>
    </div>
  );
}
