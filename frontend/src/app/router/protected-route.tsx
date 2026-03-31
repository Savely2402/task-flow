import { LoadingState } from '../../shared/ui/state-panel';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../providers/use-auth';

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10">
        <LoadingState title="Подготавливаем рабочее пространство" description="Проверяем активную сессию и восстанавливаем ваш доступ." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
