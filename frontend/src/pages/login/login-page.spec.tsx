import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { LoginPage } from './login-page';

const useAuthMock = vi.fn();

vi.mock('../../app/providers/use-auth', () => ({
  useAuth: () => useAuthMock(),
}));

describe('LoginPage', () => {
  beforeEach(() => {
    useAuthMock.mockReset();
  });

  it('submits login form', async () => {
    const login = vi.fn().mockResolvedValue(undefined);
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      login,
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText('Email'), 'john@example.com');
    await userEvent.type(screen.getByLabelText('Пароль'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'password123',
      });
    });
  });

  it('shows login error when request fails', async () => {
    const login = vi.fn().mockRejectedValue(new Error('Nope'));
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      login,
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    await userEvent.type(screen.getByLabelText('Email'), 'john@example.com');
    await userEvent.type(screen.getByLabelText('Пароль'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Войти' }));

    expect(await screen.findByText(/Не удалось войти/i)).toBeInTheDocument();
  });

  it('shows register navigation link', () => {
    useAuthMock.mockReturnValue({
      isAuthenticated: false,
      isInitializing: false,
      login: vi.fn(),
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Вход в TaskFlow' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Создать аккаунт' })).toHaveAttribute('href', '/register');
  });
});
