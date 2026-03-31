import { AlertTriangle, Inbox, LoaderCircle } from 'lucide-react';

import { cn } from '../lib/cn';
import { Button } from './button';

interface BaseStatePanelProps {
  title: string;
  description: string;
  className?: string;
}

export function EmptyState({ title, description, className }: BaseStatePanelProps) {
  return (
    <div className={cn('flex flex-col items-center rounded-[1.5rem] border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.45)] px-6 py-12 text-center', className)}>
      <div className="mb-4 rounded-full bg-[hsl(var(--secondary))] p-4 text-[hsl(var(--primary))]">
        <Inbox className="size-6" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
    </div>
  );
}

export function ErrorState({
  title,
  description,
  className,
  actionLabel,
  onAction,
}: BaseStatePanelProps & { actionLabel?: string; onAction?: () => void }) {
  return (
    <div className={cn('flex flex-col items-center rounded-[1.5rem] border border-[hsl(var(--destructive)/0.2)] bg-[hsl(var(--destructive-soft))] px-6 py-10 text-center', className)}>
      <div className="mb-4 rounded-full bg-[hsl(var(--destructive))] p-4 text-[hsl(var(--destructive-foreground))]">
        <AlertTriangle className="size-6" />
      </div>
      <h3 className="text-lg font-semibold text-[hsl(var(--foreground))]">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
      {actionLabel && onAction ? (
        <Button variant="outline" className="mt-6" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function LoadingState({ title, description, className }: BaseStatePanelProps) {
  return (
    <div className={cn('flex flex-col items-center rounded-[1.5rem] border border-[hsl(var(--border))] bg-[hsl(var(--muted)/0.35)] px-6 py-10 text-center', className)}>
      <div className="mb-4 rounded-full bg-[hsl(var(--secondary))] p-4 text-[hsl(var(--primary))]">
        <LoaderCircle className="size-6 animate-spin" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
    </div>
  );
}
