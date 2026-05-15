import type { Priority, Role, TaskStatus } from '../../types';

interface BadgeProps {
  variant: 'priority' | 'status' | 'role';
  value: Priority | TaskStatus | Role;
}

const priorityStyles: Record<Priority, string> = {
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  urgent: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const statusStyles: Record<TaskStatus, string> = {
  todo: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
  in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
};

const roleStyles: Record<Role, string> = {
  admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  member: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
};

const labels: Record<string, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
  todo: 'To Do',
  in_progress: 'In Progress',
  completed: 'Completed',
  admin: 'Admin',
  member: 'Member',
};

const styleMap = {
  priority: priorityStyles,
  status: statusStyles,
  role: roleStyles,
};

export default function Badge({ variant, value }: BadgeProps) {
  const styles = styleMap[variant][value as Priority & TaskStatus & Role];

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${styles}`}>
      {labels[value]}
    </span>
  );
}
