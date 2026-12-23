import { STATUS_LABELS, type TaskStatus } from '../types/task';

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`status status-${status}`}>{STATUS_LABELS[status]}</span>;
}
