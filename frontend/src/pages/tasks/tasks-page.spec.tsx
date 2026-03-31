import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { TasksPage } from './tasks-page';

const { toast } = vi.hoisted(() => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const categoryHooks = {
  useCategories: vi.fn(),
};

const taskHooks = {
  useTasks: vi.fn(),
  useCreateTask: vi.fn(),
  useUpdateTask: vi.fn(),
  useDeleteTask: vi.fn(),
};

vi.mock('sonner', () => ({
  toast,
}));

vi.mock('../../shared/ui/select', async () => {
  const React = await import('react');

  interface TriggerProps {
    'aria-label'?: string;
  }

  interface ItemProps {
    value: string;
    children: React.ReactNode;
  }

  function Select({
    value,
    onValueChange,
    children,
  }: {
    value?: string;
    onValueChange?: (value: string) => void;
    children: React.ReactNode;
  }) {
    let triggerProps: TriggerProps = {};
    const optionElements: React.ReactElement<ItemProps>[] = [];

    function collectOptions(nodes: React.ReactNode): void {
      React.Children.forEach(nodes, (node) => {
        if (!React.isValidElement(node)) {
          return;
        }

        const displayName = (node.type as { displayName?: string }).displayName;

        if (displayName === 'MockSelectTrigger') {
          triggerProps = node.props as TriggerProps;
        }

        if (displayName === 'MockSelectItem') {
          optionElements.push(node as React.ReactElement<ItemProps>);
        }

        if ('props' in node) {
          collectOptions((node.props as { children?: React.ReactNode }).children);
        }
      });
    }

    collectOptions(children);

    return (
      <select
        aria-label={triggerProps['aria-label']}
        value={value}
        onChange={(event) => onValueChange?.(event.target.value)}
      >
        {optionElements.map((item) => (
          <option key={item.props.value} value={item.props.value}>
            {item.props.children}
          </option>
        ))}
      </select>
    );
  }

  function SelectTrigger({ children }: { children?: React.ReactNode }) {
    return <>{children}</>;
  }

  SelectTrigger.displayName = 'MockSelectTrigger';

  function SelectContent({ children }: { children: React.ReactNode }) {
    return <>{children}</>;
  }

  function SelectItem({ children }: ItemProps) {
    return <>{children}</>;
  }

  SelectItem.displayName = 'MockSelectItem';

  function SelectValue() {
    return null;
  }

  return {
    Select,
    SelectTrigger,
    SelectContent,
    SelectItem,
    SelectValue,
  };
});

vi.mock('../../features/categories/category-hooks', () => ({
  useCategories: () => categoryHooks.useCategories(),
}));

vi.mock('../../features/tasks/task-hooks', () => ({
  useTasks: (filters: unknown) => taskHooks.useTasks(filters),
  useCreateTask: () => taskHooks.useCreateTask(),
  useUpdateTask: () => taskHooks.useUpdateTask(),
  useDeleteTask: () => taskHooks.useDeleteTask(),
}));

describe('TasksPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoryHooks.useCategories.mockReturnValue({
      data: [
        {
          id: 'cat-1',
          name: 'Work',
          createdAt: '2026-03-24T00:00:00.000Z',
          updatedAt: '2026-03-24T00:00:00.000Z',
        },
      ],
    });
    taskHooks.useCreateTask.mockReturnValue({ isPending: false, mutateAsync: vi.fn().mockResolvedValue(undefined) });
    taskHooks.useUpdateTask.mockReturnValue({ isPending: false, mutateAsync: vi.fn().mockResolvedValue(undefined) });
    taskHooks.useDeleteTask.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue(undefined) });
  });

  it('shows loading and empty states', () => {
    taskHooks.useTasks.mockReturnValue({
      isLoading: true,
      isError: false,
      data: undefined,
    });

    const { rerender } = render(<TasksPage />);

    expect(screen.getByText('Загружаем список задач')).toBeInTheDocument();

    taskHooks.useTasks.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        items: [],
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 1,
      },
    });

    rerender(<TasksPage />);

    expect(screen.getByText(/Задач по текущим фильтрам не найдено/i)).toBeInTheDocument();
  });

  it('creates a task and passes category selection', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const createMutation = { isPending: false, mutateAsync: vi.fn().mockResolvedValue(undefined) };
    taskHooks.useCreateTask.mockReturnValue(createMutation);
    taskHooks.useTasks.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        items: [],
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 1,
      },
    });

    render(<TasksPage />);

    await user.click(screen.getByRole('button', { name: 'Новая задача' }));
    await user.type(screen.getByLabelText('Название'), 'Write tests');
    await user.selectOptions(screen.getByLabelText('Приоритет'), 'high');
    await user.selectOptions(screen.getByLabelText('Категория'), 'cat-1');
    await user.type(screen.getByLabelText('Дедлайн'), '2026-04-01');
    await user.click(screen.getByRole('button', { name: 'Создать задачу' }));

    await waitFor(() => {
      expect(createMutation.mutateAsync).toHaveBeenCalledWith({
        title: 'Write tests',
        status: 'active',
        priority: 'high',
        deadline: '2026-04-01',
        categoryId: 'cat-1',
      });
    });
  });

  it('edits and deletes an existing task', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const updateMutation = { isPending: false, mutateAsync: vi.fn().mockResolvedValue(undefined) };
    const deleteMutation = { mutateAsync: vi.fn().mockResolvedValue(undefined) };
    taskHooks.useUpdateTask.mockReturnValue(updateMutation);
    taskHooks.useDeleteTask.mockReturnValue(deleteMutation);
    taskHooks.useTasks.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        items: [
          {
            id: 'task-1',
            title: 'Initial task',
            status: 'active',
            priority: 'medium',
            deadline: '2026-04-01',
            categoryId: 'cat-1',
            category: { id: 'cat-1', name: 'Work' },
            createdAt: '2026-03-24T00:00:00.000Z',
            updatedAt: '2026-03-24T00:00:00.000Z',
          },
        ],
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
      },
    });

    render(<TasksPage />);

    expect(screen.getByText(/01\.04\.2026/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Редактировать' }));
    const titleInput = screen.getByLabelText('Название');
    await user.clear(titleInput);
    await user.type(titleInput, 'Updated task');
    await user.selectOptions(screen.getByLabelText('Статус'), 'completed');
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }));

    await waitFor(() => {
      expect(updateMutation.mutateAsync).toHaveBeenCalledWith({
        taskId: 'task-1',
        values: {
          title: 'Updated task',
          status: 'completed',
          priority: 'medium',
          deadline: '2026-04-01',
          categoryId: 'cat-1',
        },
      });
    });

    await user.click(screen.getByRole('button', { name: /Действия для задачи Initial task/i }));
    await user.click(await screen.findByRole('menuitem', { name: 'Удалить' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(deleteMutation.mutateAsync).toHaveBeenCalledWith('task-1');
    });
  });

  it('passes filter, sort and pagination changes into query hook', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    taskHooks.useTasks.mockReturnValue({
      isLoading: false,
      isError: false,
      data: {
        items: [
          {
            id: 'task-1',
            title: 'Visible task',
            status: 'active',
            priority: 'medium',
            deadline: null,
            categoryId: null,
            category: null,
            createdAt: '2026-03-24T00:00:00.000Z',
            updatedAt: '2026-03-24T00:00:00.000Z',
          },
        ],
        page: 1,
        pageSize: 10,
        total: 15,
        totalPages: 2,
      },
    });

    render(<TasksPage />);

    expect(taskHooks.useTasks).toHaveBeenLastCalledWith({
      page: 1,
      status: 'all',
      categoryId: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });

    await user.click(screen.getByRole('tab', { name: 'Завершенные' }));
    await user.selectOptions(screen.getByLabelText('Категория фильтра'), 'cat-1');
    await user.selectOptions(screen.getByLabelText('Поле сортировки'), 'deadline');
    await user.selectOptions(screen.getByLabelText('Порядок сортировки'), 'asc');
    await user.click(screen.getByRole('button', { name: 'Вперед' }));

    await waitFor(() => {
      expect(taskHooks.useTasks).toHaveBeenLastCalledWith({
        page: 2,
        status: 'completed',
        categoryId: 'cat-1',
        sortBy: 'deadline',
        sortOrder: 'asc',
      });
    });
  });
});
