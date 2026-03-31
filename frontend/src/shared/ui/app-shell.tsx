import { LayoutDashboard, LogOut, Menu, NotebookPen, PanelsTopLeft, UserCircle2 } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

import { useAuth } from '../../app/providers/use-auth';
import { cn } from '../lib/cn';
import { Button } from './button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu';
import { Separator } from './separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from './sheet';

const navigationItems = [
  {
    to: '/tasks',
    label: 'Задачи',
    description: 'Список, фильтры и дедлайны',
    icon: LayoutDashboard,
  },
  {
    to: '/categories',
    label: 'Категории',
    description: 'Структура и группировка задач',
    icon: PanelsTopLeft,
  },
];

export function AppShell() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(8,145,178,0.16),transparent_28%),linear-gradient(180deg,#f8fbfd_0%,#eef4f8_100%)]">
      <header className="sticky top-0 z-40 border-b border-[hsl(var(--border)/0.7)] bg-[rgba(248,251,253,0.86)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <div className="flex size-12 items-center justify-center rounded-[1.35rem] bg-[linear-gradient(145deg,hsl(var(--primary)),hsl(var(--primary-strong)))] text-[hsl(var(--primary-foreground))] shadow-[0_18px_45px_-22px_hsl(var(--primary)/0.7)]">
              <NotebookPen className="size-5" />
            </div>
            <div>
              <div className="text-[0.72rem] font-bold uppercase tracking-[0.35em] text-[hsl(var(--muted-foreground))]">
                Productivity Workspace
              </div>
              <div className="text-2xl font-semibold tracking-[-0.04em] text-[hsl(var(--foreground))]">TaskFlow</div>
            </div>
          </div>

          {/* <nav className="hidden items-center gap-2 lg:flex">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'group flex min-w-56 items-center gap-3 rounded-[1.4rem] border px-4 py-3 transition',
                      isActive
                        ? 'border-[hsl(var(--primary)/0.14)] bg-[hsl(var(--card))] shadow-[0_24px_70px_-42px_rgba(15,23,42,0.45)]'
                        : 'border-transparent bg-transparent hover:border-[hsl(var(--border))] hover:bg-[hsl(var(--card)/0.7)]',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div
                        className={cn(
                          'flex size-10 items-center justify-center rounded-full transition',
                          isActive
                            ? 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]'
                            : 'bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] group-hover:text-[hsl(var(--foreground))]',
                        )}
                      >
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{item.label}</div>
                        <div className="truncate text-xs text-[hsl(var(--muted-foreground))]">{item.description}</div>
                      </div>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav> */}

          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Открыть навигацию">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[90vw] max-w-sm">
                <SheetHeader className="pr-10">
                  <SheetTitle>Навигация TaskFlow</SheetTitle>
                  <SheetDescription>Переходите между задачами и категориями, не теряя контекст работы.</SheetDescription>
                </SheetHeader>

                <div className="mt-4 space-y-2">
                  {navigationItems.map((item) => {
                    const Icon = item.icon;

                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-[1.3rem] border px-4 py-3 transition',
                            isActive
                              ? 'border-[hsl(var(--primary)/0.15)] bg-[hsl(var(--info-soft))]'
                              : 'border-[hsl(var(--border))] bg-[hsl(var(--card))]',
                          )
                        }
                      >
                        <div className="flex size-10 items-center justify-center rounded-full bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]">
                          <Icon className="size-4" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{item.label}</div>
                          <div className="text-xs text-[hsl(var(--muted-foreground))]">{item.description}</div>
                        </div>
                      </NavLink>
                    );
                  })}
                </div>
              </SheetContent>
            </Sheet>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="h-12 rounded-[1.2rem] px-4">
                  <UserCircle2 className="size-4" />
                  <span className="hidden max-w-44 truncate sm:inline">{user?.email}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>Аккаунт</DropdownMenuLabel>
                <div className="px-3 pb-2 text-sm text-[hsl(var(--muted-foreground))]">{user?.email}</div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => void logout()} className="text-[hsl(var(--destructive-foreground-soft))]">
                  <LogOut className="size-4" />
                  Выйти
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:px-8 lg:py-10">
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-[2rem] border border-[hsl(var(--border))] bg-[rgba(255,255,255,0.7)] p-5 shadow-[0_24px_70px_-42px_rgba(15,23,42,0.45)] backdrop-blur">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-[0.32em] text-[hsl(var(--muted-foreground))]">Рабочая зона</div>
              <div className="text-lg font-semibold tracking-[-0.03em]">Навигация</div>
            </div>

            <Separator className="my-5" />

            <div className="space-y-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-start gap-3 rounded-[1.35rem] px-4 py-3 transition',
                        isActive ? 'bg-[hsl(var(--foreground))] text-white' : 'hover:bg-[hsl(var(--secondary))]',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div
                          className={cn(
                            'mt-0.5 flex size-9 items-center justify-center rounded-full',
                            isActive ? 'bg-white/12 text-white' : 'bg-[hsl(var(--secondary))] text-[hsl(var(--primary))]',
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <div className="min-w-0">
                          <div className={cn('text-sm font-semibold', isActive ? 'text-white' : 'text-[hsl(var(--foreground))]')}>
                            {item.label}
                          </div>
                          <div className={cn('text-xs leading-5', isActive ? 'text-white/75' : 'text-[hsl(var(--muted-foreground))]')}>
                            {item.description}
                          </div>
                        </div>
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>

            <Separator className="my-5" />

            <div className="rounded-[1.5rem] bg-[linear-gradient(165deg,hsl(var(--primary)/0.1),rgba(255,255,255,0.92))] p-4">
              <div className="text-sm font-semibold">Личный контур</div>
              <p className="mt-1 text-sm leading-6 text-[hsl(var(--muted-foreground))]">
                Все задачи и категории изолированы внутри вашей учетной записи.
              </p>
            </div>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
