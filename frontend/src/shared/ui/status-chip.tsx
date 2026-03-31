import type { TaskPriority, TaskStatus } from '../../entities/task/task-types';
import { Badge } from './badge';

interface StatusChipProps {
  children: TaskStatus | TaskPriority;
}

export function StatusChip({ children }: StatusChipProps) {
  const variant =
    children === 'completed'
      ? 'success'
      : children === 'active'
        ? 'info'
        : children === 'high'
          ? 'destructive'
          : children === 'medium'
            ? 'warning'
            : 'outline';

  return (
    <Badge variant={variant}>
      {children}
    </Badge>
  );
}
