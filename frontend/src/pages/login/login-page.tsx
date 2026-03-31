import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '../../app/providers/use-auth';
import { Button } from '../../shared/ui/button';
import { FormField } from '../../shared/ui/form-field';
import { Input } from '../../shared/ui/input';
import { AuthShell } from '../auth/auth-shell';

export function LoginPage() {
  const { isAuthenticated, isInitializing, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInitializing && isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await login({ email, password });
      const redirectTo = (location.state as { from?: string } | null)?.from ?? '/tasks';
      navigate(redirectTo, { replace: true });
    } catch {
      setError('Не удалось войти. Проверьте почту и пароль.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Вход в TaskFlow"
      description="Войдите, чтобы вернуться к своим задачам, категориям и текущему рабочему ритму."
      footerPrompt="Еще нет аккаунта?"
      footerLinkLabel="Создать аккаунт"
      footerLinkTo="/register"
      footerHint="Все задачи и категории остаются только внутри вашей учетной записи."
    >
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
        <FormField label="Email" htmlFor="login-email">
          <Input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormField>

        <FormField label="Пароль" htmlFor="login-password">
          <Input
            id="login-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Введите пароль"
            required
          />
        </FormField>

        {error ? (
          <div className="rounded-[1.2rem] border border-[hsl(var(--destructive)/0.16)] bg-[hsl(var(--destructive-soft))] px-4 py-3 text-sm text-[hsl(var(--destructive-foreground-soft))]">
            {error}
          </div>
        ) : null}

        <Button
          type="submit"
          size="lg"
          className="mt-2 h-12 w-full text-base shadow-[0_20px_40px_-26px_hsl(var(--primary)/0.72)]"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Входим...' : 'Войти'}
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
