const styles = {
  low: 'bg-mist-200 text-ink-700',
  medium: 'bg-flow-review/15 text-flow-review',
  high: 'bg-amber-400/20 text-amber-600',
  urgent: 'bg-rose-500/15 text-rose-600',
};

const labels = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export default function PriorityBadge({ priority, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles[priority]} ${className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          priority === 'urgent'
            ? 'bg-rose-600'
            : priority === 'high'
            ? 'bg-amber-600'
            : priority === 'medium'
            ? 'bg-flow-review'
            : 'bg-ink-600'
        }`}
      />
      {labels[priority]}
    </span>
  );
}
