import { Navigate, Route, Routes } from 'react-router-dom';

import { AppShell } from '../../shared/ui/app-shell';
import { CategoriesPage } from '../../pages/categories/categories-page';
import { LoginPage } from '../../pages/login/login-page';
import { RegisterPage } from '../../pages/register/register-page';
import { TasksPage } from '../../pages/tasks/tasks-page';
import { ProtectedRoute } from './protected-route';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/tasks" replace />} />
    </Routes>
  );
}
