export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface TaskCategory {
  id: string;
  name: string;
}

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string | null;
  categoryId: string | null;
  category: TaskCategory | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskListResponse {
  items: Task[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface TaskFilters {
  page: number;
  status: 'all' | TaskStatus;
  categoryId: string;
  sortBy: 'createdAt' | 'deadline';
  sortOrder: 'asc' | 'desc';
}

export interface TaskFormValues {
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline: string;
  categoryId: string;
}
