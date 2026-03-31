import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { useAuth } from '../../app/providers/use-auth';
import { Button } from '../../shared/ui/button';
import { FormField } from '../../shared/ui/form-field';
import { Input } from '../../shared/ui/input';
import { AuthShell } from '../auth/auth-shell';

export function RegisterPage() {
  const { isAuthenticated, isInitializing, register } = useAuth();
  const navigate = useNavigate();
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
      await register({ email, password });
      navigate('/tasks', { replace: true });
    } catch {
      setError('Не удалось создать аккаунт. Возможно, эта почта уже используется.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Создание аккаунта"
      description="Создайте личное пространство TaskFlow и начните вести задачи в спокойном, собранном ритме."
      footerPrompt="Уже есть аккаунт?"
      footerLinkLabel="Войти"
      footerLinkTo="/login"
      footerHint="После регистрации вы сразу попадете в свое рабочее пространство."
    >
      <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
        <FormField label="Email" htmlFor="register-email">
          <Input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
        </FormField>

        <FormField label="Пароль" htmlFor="register-password" hint="Минимум 8 символов.">
          <Input
            id="register-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Придумайте пароль"
            minLength={8}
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
          {isSubmitting ? 'Создаем аккаунт...' : 'Создать аккаунт'}
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </AuthShell>
  );
}
