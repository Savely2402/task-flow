import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CategoriesPage } from './categories-page';

const { toast } = vi.hoisted(() => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const hookState = {
  useCategories: vi.fn(),
  useCreateCategory: vi.fn(),
  useUpdateCategory: vi.fn(),
  useDeleteCategory: vi.fn(),
};

vi.mock('sonner', () => ({
  toast,
}));

vi.mock('../../features/categories/category-hooks', () => ({
  useCategories: () => hookState.useCategories(),
  useCreateCategory: () => hookState.useCreateCategory(),
  useUpdateCategory: () => hookState.useUpdateCategory(),
  useDeleteCategory: () => hookState.useDeleteCategory(),
}));

describe('CategoriesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state', () => {
    hookState.useCategories.mockReturnValue({
      isLoading: true,
      isError: false,
      data: undefined,
    });
    hookState.useCreateCategory.mockReturnValue({ isPending: false, mutateAsync: vi.fn() });
    hookState.useUpdateCategory.mockReturnValue({ mutateAsync: vi.fn() });
    hookState.useDeleteCategory.mockReturnValue({ mutateAsync: vi.fn() });

    render(<CategoriesPage />);

    expect(screen.getByText('Загружаем категории')).toBeInTheDocument();
  });

  it('shows empty state', () => {
    hookState.useCategories.mockReturnValue({
      isLoading: false,
      isError: false,
      data: [],
    });
    hookState.useCreateCategory.mockReturnValue({ isPending: false, mutateAsync: vi.fn() });
    hookState.useUpdateCategory.mockReturnValue({ mutateAsync: vi.fn() });
    hookState.useDeleteCategory.mockReturnValue({ mutateAsync: vi.fn() });

    render(<CategoriesPage />);

    expect(screen.getByText(/Категории пока не созданы/i)).toBeInTheDocument();
  });

  it('creates, renames and deletes categories', async () => {
    const createMutation = { isPending: false, mutateAsync: vi.fn().mockResolvedValue(undefined) };
    const updateMutation = { mutateAsync: vi.fn().mockResolvedValue(undefined) };
    const deleteMutation = { mutateAsync: vi.fn().mockResolvedValue(undefined) };

    hookState.useCategories.mockReturnValue({
      isLoading: false,
      isError: false,
      data: [
        {
          id: 'cat-1',
          name: 'Work',
          createdAt: '2026-03-24T00:00:00.000Z',
          updatedAt: '2026-03-24T00:00:00.000Z',
        },
      ],
    });
    hookState.useCreateCategory.mockReturnValue(createMutation);
    hookState.useUpdateCategory.mockReturnValue(updateMutation);
    hookState.useDeleteCategory.mockReturnValue(deleteMutation);

    render(<CategoriesPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Новая категория' }));
    await userEvent.type(screen.getByLabelText('Название категории'), 'Personal');
    await userEvent.click(screen.getByRole('button', { name: 'Создать категорию' }));
    await waitFor(() => {
      expect(createMutation.mutateAsync).toHaveBeenCalledWith({ name: 'Personal' });
    });

    await userEvent.click(screen.getByRole('button', { name: /Действия для категории Work/i }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Переименовать' }));
    const renameInput = screen.getByDisplayValue('Work');
    await userEvent.clear(renameInput);
    await userEvent.type(renameInput, 'Focus');
    await userEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

    await waitFor(() => {
      expect(updateMutation.mutateAsync).toHaveBeenCalledWith({
        categoryId: 'cat-1',
        name: 'Focus',
      });
    });

    await userEvent.click(screen.getByRole('button', { name: /Действия для категории Work/i }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Удалить' }));
    const dialog = await screen.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(deleteMutation.mutateAsync).toHaveBeenCalledWith('cat-1');
    });
  });

  it('shows duplicate-name error', async () => {
    const createMutation = vi.fn().mockRejectedValue(new Error('duplicate'));

    hookState.useCategories.mockReturnValue({
      isLoading: false,
      isError: false,
      data: [],
    });
    hookState.useCreateCategory.mockReturnValue({
      isPending: false,
      mutateAsync: createMutation,
    });
    hookState.useUpdateCategory.mockReturnValue({ mutateAsync: vi.fn() });
    hookState.useDeleteCategory.mockReturnValue({ mutateAsync: vi.fn() });

    render(<CategoriesPage />);

    await userEvent.click(screen.getByRole('button', { name: 'Новая категория' }));
    await userEvent.type(screen.getByLabelText('Название категории'), 'Work');
    await userEvent.click(screen.getByRole('button', { name: 'Создать категорию' }));

    await waitFor(() => {
      expect(createMutation).toHaveBeenCalledWith({ name: 'Work' });
      expect(toast.error).toHaveBeenCalledWith('Не удалось создать категорию');
    });
  });
});
