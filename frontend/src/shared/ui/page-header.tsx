import type { PropsWithChildren, ReactNode } from 'react';

import { cn } from '../lib/cn';

interface PageHeaderProps extends PropsWithChildren {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, description, actions, className, children }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between', className)}>
      <div className="space-y-3">
        {eyebrow ? <div className="text-xs font-bold uppercase tracking-[0.35em] text-[hsl(var(--muted-foreground))]">{eyebrow}</div> : null}
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-[hsl(var(--foreground))] sm:text-4xl">{title}</h1>
          {description ? <p className="max-w-2xl text-sm leading-6 text-[hsl(var(--muted-foreground))] sm:text-base">{description}</p> : null}
        </div>
        {children}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </div>
  );
}
