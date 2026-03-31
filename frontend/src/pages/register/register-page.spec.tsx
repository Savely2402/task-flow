import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RegisterPage } from './register-page';

const useAuthMock = vi.fn();

vi.mock('../../app/providers/use-auth', () => ({
  useAuth: () => useAuthMock(),
}));

describe('RegisterPage', () => {
  beforeEach(() => {
    useAuthMock.mockReset();
  });

  it('submits register form', async () => {
    const register = vi.fn().mockResolvedValue(undefined);
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      register,
    });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText('Email'), 'john@example.com');
    await userEvent.type(screen.getByLabelText('Пароль'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Создать аккаунт' }));

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
      });
    });
  });

  it('shows register error when request fails', async () => {
    const register = vi.fn().mockRejectedValue(new Error('Nope'));
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      register,
    });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText('Email'), 'john@example.com');
    await userEvent.type(screen.getByLabelText('Пароль'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Создать аккаунт' }));

    expect(await screen.findByText(/Не удалось создать аккаунт/i)).toBeInTheDocument();
  });

  it('shows login navigation link', () => {
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      register: vi.fn(),
    });

    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Создание аккаунта' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Войти' })).toHaveAttribute('href', '/login');
  });
});
