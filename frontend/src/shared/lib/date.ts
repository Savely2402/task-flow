export function formatDate(value: string | null): string {
  if (!value) {
    return 'Без дедлайна';
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(`${value}T00:00:00`));
}
