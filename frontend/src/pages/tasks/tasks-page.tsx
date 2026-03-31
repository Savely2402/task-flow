import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  CircleDashed,
  FunnelPlus,
  Layers3,
  MoreHorizontal,
  Plus,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import type { Task, TaskFilters, TaskFormValues } from '../../entities/task/task-types';
import { useCategories } from '../../features/categories/category-hooks';
import { useCreateTask, useDeleteTask, useTasks, useUpdateTask } from '../../features/tasks/task-hooks';
import { formatDate } from '../../shared/lib/date';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../shared/ui/alert-dialog';
import { Button } from '../../shared/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../shared/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../shared/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../shared/ui/dropdown-menu';
import { EmptyState, ErrorState, LoadingState } from '../../shared/ui/state-panel';
import { FormField } from '../../shared/ui/form-field';
import { Input } from '../../shared/ui/input';
import { PageHeader } from '../../shared/ui/page-header';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../shared/ui/select';
import { Separator } from '../../shared/ui/separator';
import { StatusChip } from '../../shared/ui/status-chip';
import { Tabs, TabsList, TabsTrigger } from '../../shared/ui/tabs';

const defaultFilters: TaskFilters = {
  page: 1,
  status: 'all',
  categoryId: '',
  sortBy: 'createdAt',
  sortOrder: 'desc',
};

const emptyForm: TaskFormValues = {
  title: '',
  status: 'active',
  priority: 'medium',
  deadline: '',
  categoryId: '',
};

function getSortLabel(filters: TaskFilters): string {
  if (filters.sortBy === 'deadline') {
    return filters.sortOrder === 'asc' ? 'Ближайшие дедлайны' : 'Поздние дедлайны';
  }

  return filters.sortOrder === 'desc' ? 'Новые сверху' : 'Старые сверху';
}

export function TasksPage() {
  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [formValues, setFormValues] = useState<TaskFormValues>(emptyForm);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const tasksQuery = useTasks(filters);
  const categoriesQuery = useCategories();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const taskItems = useMemo(() => tasksQuery.data?.items ?? [], [tasksQuery.data?.items]);
  const metrics = useMemo(() => {
    return {
      total: tasksQuery.data?.total ?? 0,
      active: taskItems.filter((task) => task.status === 'active').length,
      completed: taskItems.filter((task) => task.status === 'completed').length,
    };
  }, [taskItems, tasksQuery.data?.total]);

  function patchForm<K extends keyof TaskFormValues>(key: K, value: TaskFormValues[K]): void {
    setFormValues((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function resetForm(): void {
    setEditingTask(null);
    setFormValues(emptyForm);
  }

  function openCreateDialog(): void {
    resetForm();
    setIsDialogOpen(true);
  }

  function openEditDialog(task: Task): void {
    setEditingTask(task);
    setFormValues({
      title: task.title,
      status: task.status,
      priority: task.priority,
      deadline: task.deadline ?? '',
      categoryId: task.categoryId ?? '',
    });
    setIsDialogOpen(true);
  }

  function closeDialog(isOpen: boolean): void {
    setIsDialogOpen(isOpen);

    if (!isOpen) {
      resetForm();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    try {
      if (editingTask) {
        await updateTask.mutateAsync({ taskId: editingTask.id, values: formValues });
        toast.success('Задача обновлена');
      } else {
        await createTask.mutateAsync(formValues);
        toast.success('Задача создана');
      }

      closeDialog(false);
    } catch {
      toast.error('Не удалось сохранить задачу');
    }
  }

  async function confirmDeleteTask(): Promise<void> {
    if (!taskToDelete) {
      return;
    }

    try {
      await deleteTask.mutateAsync(taskToDelete.id);
      toast.success('Задача удалена');
      setTaskToDelete(null);

      if (editingTask?.id === taskToDelete.id) {
        closeDialog(false);
      }
    } catch {
      toast.error('Не удалось удалить задачу');
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Рабочий контур"
        title="Задачи"
        description="Собирайте задачи в аккуратный поток: фильтруйте по статусу, отслеживайте дедлайны и управляйте приоритетами без визуального шума."
        actions={
          <Button size="lg" onClick={openCreateDialog}>
            <Plus className="size-4" />
            Новая задача
          </Button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="border-transparent bg-[linear-gradient(165deg,rgba(8,145,178,0.16),rgba(255,255,255,0.92))]">
            <CardContent className="p-5">
              <div className="text-xs font-bold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">Всего</div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.05em]">{metrics.total}</div>
              <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Задач по текущей выборке</div>
            </CardContent>
          </Card>
          <Card className="border-transparent bg-[linear-gradient(165deg,rgba(34,197,94,0.12),rgba(255,255,255,0.94))]">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">
                <CircleDashed className="size-4 text-[hsl(var(--primary))]" />
                Активные
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.05em]">{metrics.active}</div>
              <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Требуют внимания</div>
            </CardContent>
          </Card>
          <Card className="border-transparent bg-[linear-gradient(165deg,rgba(234,179,8,0.14),rgba(255,255,255,0.94))]">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">
                <CircleCheckBig className="size-4 text-emerald-600" />
                Завершенные
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.05em]">{metrics.completed}</div>
              <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Уже закрыты</div>
            </CardContent>
          </Card>
        </div>
      </PageHeader>

      <Card className="overflow-hidden">
        <CardHeader className="gap-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <CardTitle className="text-2xl tracking-[-0.04em]">Поток задач</CardTitle>
              <CardDescription className="mt-2">
                Текущий режим: {getSortLabel(filters)}{filters.categoryId ? ', c выбранной категорией' : ''}.
              </CardDescription>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--secondary))] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">
              <FunnelPlus className="size-4" />
              Фильтры и сортировка
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <Tabs
              value={filters.status}
              onValueChange={(value) =>
                setFilters((current) => ({
                  ...current,
                  page: 1,
                  status: value as TaskFilters['status'],
                }))
              }
            >
              <TabsList>
                <TabsTrigger value="all">Все</TabsTrigger>
                <TabsTrigger value="active">Активные</TabsTrigger>
                <TabsTrigger value="completed">Завершенные</TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-4">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">Категория</div>
                <Select
                  value={filters.categoryId || 'all'}
                  onValueChange={(value) =>
                    setFilters((current) => ({
                      ...current,
                      page: 1,
                      categoryId: value === 'all' ? '' : value,
                    }))
                  }
                >
                  <SelectTrigger aria-label="Категория фильтра">
                    <SelectValue placeholder="Все категории" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все категории</SelectItem>
                    {categoriesQuery.data?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">Поле сортировки</div>
                <Select
                  value={filters.sortBy}
                  onValueChange={(value) =>
                    setFilters((current) => ({
                      ...current,
                      page: 1,
                      sortBy: value as TaskFilters['sortBy'],
                    }))
                  }
                >
                  <SelectTrigger aria-label="Поле сортировки">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="createdAt">Дата создания</SelectItem>
                    <SelectItem value="deadline">Дедлайн</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-[0.18em] text-[hsl(var(--muted-foreground))]">Порядок</div>
                <Select
                  value={filters.sortOrder}
                  onValueChange={(value) =>
                    setFilters((current) => ({
                      ...current,
                      page: 1,
                      sortOrder: value as TaskFilters['sortOrder'],
                    }))
                  }
                >
                  <SelectTrigger aria-label="Порядок сортировки">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">По убыванию</SelectItem>
                    <SelectItem value="asc">По возрастанию</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="hidden xl:block">
                <Card className="h-full border-dashed bg-[hsl(var(--muted)/0.45)]">
                  <CardContent className="flex h-full items-center justify-between p-4">
                    <div>
                      <div className="text-sm font-semibold">Текущая страница</div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))]">
                        {tasksQuery.data ? `${tasksQuery.data.page} из ${tasksQuery.data.totalPages}` : '1 из 1'}
                      </div>
                    </div>
                    <Layers3 className="size-5 text-[hsl(var(--primary))]" />
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="pt-6">
          {tasksQuery.isLoading ? (
            <LoadingState title="Загружаем список задач" description="Собираем текущую страницу, фильтры и дедлайны." />
          ) : null}

          {tasksQuery.isError ? (
            <ErrorState
              title="Не удалось загрузить задачи"
              description="Похоже, данные сейчас недоступны. Попробуйте обновить страницу или повторить запрос позже."
            />
          ) : null}

          {!tasksQuery.isLoading && !tasksQuery.isError && taskItems.length === 0 ? (
            <EmptyState
              title="Задач по текущим фильтрам не найдено"
              description="Сбросьте часть фильтров или создайте новую задачу, чтобы заполнить рабочий поток."
            />
          ) : null}

          {!tasksQuery.isLoading && !tasksQuery.isError && taskItems.length > 0 ? (
            <div className="space-y-4">
              {taskItems.map((task) => (
                <Card
                  key={task.id}
                  className="overflow-hidden border-[hsl(var(--border))] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.94))]"
                >
                  <CardContent className="p-5">
                    <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                      <div className="min-w-0 space-y-4">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusChip>{task.status}</StatusChip>
                            <StatusChip>{task.priority}</StatusChip>
                          </div>
                          <div className="text-xl font-semibold tracking-[-0.03em] text-[hsl(var(--foreground))]">{task.title}</div>
                          <div className="flex flex-wrap items-center gap-3 text-sm text-[hsl(var(--muted-foreground))]">
                            <span className="inline-flex items-center gap-2">
                              <CalendarClock className="size-4 text-[hsl(var(--primary))]" />
                              {formatDate(task.deadline)}
                            </span>
                            <span className="inline-flex items-center gap-2">
                              <Layers3 className="size-4 text-[hsl(var(--primary))]" />
                              {task.category?.name ?? 'Без категории'}
                            </span>
                          </div>
                        </div>

                        <div className="rounded-[1.2rem] bg-[hsl(var(--secondary)/0.6)] px-4 py-3 text-sm text-[hsl(var(--muted-foreground))]">
                          Создана {new Date(task.createdAt).toLocaleDateString('ru-RU')} · Обновлена{' '}
                          {new Date(task.updatedAt).toLocaleDateString('ru-RU')}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2">
                        {/* <Button variant="outline" onClick={() => openEditDialog(task)}>
                          Редактировать
                        </Button> */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label={`Действия для задачи ${task.title}`}>
                              <MoreHorizontal className="size-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(task)}>Редактировать</DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setTaskToDelete(task)}
                              className="text-[hsl(var(--destructive-foreground-soft))]"
                            >
                              Удалить
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex flex-col gap-4 rounded-[1.6rem] border border-[hsl(var(--border))] bg-[hsl(var(--secondary)/0.4)] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm text-[hsl(var(--muted-foreground))]">
                  Страница {tasksQuery.data?.page ?? filters.page} из {tasksQuery.data?.totalPages ?? 1}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={(tasksQuery.data?.page ?? filters.page) <= 1}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: Math.max(1, current.page - 1),
                      }))
                    }
                  >
                    <ChevronLeft className="size-4" />
                    Назад
                  </Button>
                  <Button
                    type="button"
                    disabled={(tasksQuery.data?.page ?? filters.page) >= (tasksQuery.data?.totalPages ?? 1)}
                    onClick={() =>
                      setFilters((current) => ({
                        ...current,
                        page: current.page + 1,
                      }))
                    }
                  >
                    Вперед
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={closeDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingTask ? 'Редактирование задачи' : 'Новая задача'}</DialogTitle>
            <DialogDescription>
              Заполните основные поля, чтобы зафиксировать задачу в рабочем потоке.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5" onSubmit={(event) => void handleSubmit(event)}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField label="Название" htmlFor="task-title">
                  <Input
                    id="task-title"
                    value={formValues.title}
                    onChange={(event) => patchForm('title', event.target.value)}
                    placeholder="Например: Подготовить архитектурный обзор"
                    required
                  />
                </FormField>
              </div>

              <FormField label="Статус">
                <Select value={formValues.status} onValueChange={(value) => patchForm('status', value as TaskFormValues['status'])}>
                  <SelectTrigger aria-label="Статус">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Активная</SelectItem>
                    <SelectItem value="completed">Завершенная</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="Приоритет">
                <Select
                  value={formValues.priority}
                  onValueChange={(value) => patchForm('priority', value as TaskFormValues['priority'])}
                >
                  <SelectTrigger aria-label="Приоритет">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Низкий</SelectItem>
                    <SelectItem value="medium">Средний</SelectItem>
                    <SelectItem value="high">Высокий</SelectItem>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField label="Дедлайн" htmlFor="task-deadline" hint="Можно оставить пустым, если срок не задан.">
                <Input
                  id="task-deadline"
                  type="date"
                  value={formValues.deadline}
                  onChange={(event) => patchForm('deadline', event.target.value)}
                />
              </FormField>

              <FormField label="Категория">
                <Select
                  value={formValues.categoryId || 'none'}
                  onValueChange={(value) => patchForm('categoryId', value === 'none' ? '' : value)}
                >
                  <SelectTrigger aria-label="Категория">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Без категории</SelectItem>
                    {categoriesQuery.data?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeDialog(false)}>
                Отмена
              </Button>
              <Button type="submit" disabled={createTask.isPending || updateTask.isPending}>
                {editingTask ? 'Сохранить изменения' : 'Создать задачу'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(taskToDelete)} onOpenChange={(open) => !open && setTaskToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить задачу?</AlertDialogTitle>
            <AlertDialogDescription>
              Задача «{taskToDelete?.title ?? 'Без названия'}» будет удалена без возможности восстановления.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={() => void confirmDeleteTask()}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
