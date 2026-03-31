import { Edit3, FolderKanban, MoreHorizontal, Plus, Shapes, Trash2 } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { toast } from 'sonner';

import type { Category } from '../../entities/category/category-types';
import { useCreateCategory, useCategories, useDeleteCategory, useUpdateCategory } from '../../features/categories/category-hooks';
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

export function CategoriesPage() {
  const categoriesQuery = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [newName, setNewName] = useState('');
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingName, setEditingName] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

  const categoryCount = categoriesQuery.data?.length ?? 0;
  const latestUpdatedDate = useMemo(() => {
    if (!categoriesQuery.data?.length) {
      return null;
    }

    return [...categoriesQuery.data]
      .sort((left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime())[0]
      .updatedAt;
  }, [categoriesQuery.data]);

  function openEditDialog(category: Category): void {
    setEditingCategory(category);
    setEditingName(category.name);
    setIsEditDialogOpen(true);
  }

  function closeEditDialog(isOpen: boolean): void {
    setIsEditDialogOpen(isOpen);

    if (!isOpen) {
      setEditingCategory(null);
      setEditingName('');
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    try {
      await createCategory.mutateAsync({ name: newName });
      toast.success('Категория создана');
      setNewName('');
      setIsCreateDialogOpen(false);
    } catch {
      toast.error('Не удалось создать категорию');
    }
  }

  async function handleRename(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!editingCategory) {
      return;
    }

    try {
      await updateCategory.mutateAsync({ categoryId: editingCategory.id, name: editingName });
      toast.success('Категория обновлена');
      closeEditDialog(false);
    } catch {
      toast.error('Не удалось переименовать категорию');
    }
  }

  async function handleDelete(): Promise<void> {
    if (!categoryToDelete) {
      return;
    }

    try {
      await deleteCategory.mutateAsync(categoryToDelete.id);
      toast.success('Категория удалена');
      setCategoryToDelete(null);
    } catch {
      toast.error('Не удалось удалить категорию');
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Организация"
        title="Категории"
        description="Соберите понятную структуру для задач: рабочие направления, домашние дела и любые собственные контексты."
        actions={
          <Button size="lg" onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="size-4" />
            Новая категория
          </Button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <Card className="border-transparent bg-[linear-gradient(165deg,rgba(15,118,110,0.14),rgba(255,255,255,0.92))]">
            <CardContent className="p-5">
              <div className="text-xs font-bold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">Всего категорий</div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.05em]">{categoryCount}</div>
              <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Доступны для выбора в задачах</div>
            </CardContent>
          </Card>
          {/* <Card className="border-transparent bg-[linear-gradient(165deg,rgba(245,158,11,0.14),rgba(255,255,255,0.92))]">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[hsl(var(--muted-foreground))]">
                <Shapes className="size-4 text-amber-600" />
                Последнее обновление
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-[-0.05em]">
                {latestUpdatedDate ? new Date(latestUpdatedDate).toLocaleDateString('ru-RU') : '—'}
              </div>
              <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">Быстрый ориентир по активности структуры</div>
            </CardContent>
          </Card> */}
        </div>
      </PageHeader>

      <Card>
        <CardHeader className="gap-3">
          <CardTitle className="text-2xl tracking-[-0.04em]">Список категорий</CardTitle>
          <CardDescription>
            Поддерживайте аккуратную структуру: именуйте категории коротко и понятно, чтобы их было удобно использовать в формах задач.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categoriesQuery.isLoading ? (
            <LoadingState title="Загружаем категории" description="Собираем актуальную структуру вашего рабочего пространства." />
          ) : null}

          {categoriesQuery.isError ? (
            <ErrorState
              title="Не удалось загрузить категории"
              description="Похоже, структура сейчас недоступна. Попробуйте повторить запрос чуть позже."
            />
          ) : null}

          {!categoriesQuery.isLoading && !categoriesQuery.isError && categoryCount === 0 ? (
            <EmptyState
              title="Категории пока не созданы"
              description="Создайте первую категорию, чтобы группировать задачи по контекстам и направлениям."
            />
          ) : null}

          {!categoriesQuery.isLoading && !categoriesQuery.isError && categoryCount > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {categoriesQuery.data?.map((category) => (
                <Card
                  key={category.id}
                  className="border-[hsl(var(--border))] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,250,252,0.94))]"
                >
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-4">
                        <div className="flex size-12 items-center justify-center rounded-[1.2rem] bg-[linear-gradient(145deg,hsl(var(--primary)/0.14),rgba(255,255,255,0.92))] text-[hsl(var(--primary))]">
                          <FolderKanban className="size-5" />
                        </div>
                        <div>
                          <div className="text-lg font-semibold tracking-[-0.03em]">{category.name}</div>
                          <div className="mt-2 text-sm text-[hsl(var(--muted-foreground))]">
                            Обновлена {new Date(category.updatedAt).toLocaleDateString('ru-RU')}
                          </div>
                        </div>
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" aria-label={`Действия для категории ${category.name}`}>
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => openEditDialog(category)}>
                            <Edit3 className="size-4" />
                            Переименовать
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setCategoryToDelete(category)}
                            className="text-[hsl(var(--destructive-foreground-soft))]"
                          >
                            <Trash2 className="size-4" />
                            Удалить
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Новая категория</DialogTitle>
            <DialogDescription>Создайте понятную категорию, чтобы группировать задачи по направлению работы.</DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={(event) => void handleCreate(event)}>
            <FormField label="Название категории" htmlFor="category-name">
              <Input
                id="category-name"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="Например: Работа"
                required
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Отмена
              </Button>
              <Button type="submit" disabled={createCategory.isPending}>
                Создать категорию
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={closeEditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Переименование категории</DialogTitle>
            <DialogDescription>Обновите название так, чтобы его было удобно использовать при создании задач.</DialogDescription>
          </DialogHeader>
          <form className="space-y-5" onSubmit={(event) => void handleRename(event)}>
            <FormField label="Новое название" htmlFor="category-rename">
              <Input
                id="category-rename"
                value={editingName}
                onChange={(event) => setEditingName(event.target.value)}
                placeholder="Например: Дом"
                required
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => closeEditDialog(false)}>
                Отмена
              </Button>
              <Button type="submit" disabled={updateCategory.isPending}>
                Сохранить
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(categoryToDelete)} onOpenChange={(open) => !open && setCategoryToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить категорию?</AlertDialogTitle>
            <AlertDialogDescription>
              Категория «{categoryToDelete?.name ?? 'Без названия'}» будет удалена. Связанные задачи сохранятся, но останутся без категории.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleDelete()}>Удалить</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
