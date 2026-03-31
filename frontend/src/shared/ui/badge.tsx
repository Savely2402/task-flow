import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../lib/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.22em] transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))]',
        outline: 'border-[hsl(var(--border))] text-[hsl(var(--foreground))]',
        success: 'border-transparent bg-[hsl(var(--success-soft))] text-[hsl(var(--success-foreground))]',
        warning: 'border-transparent bg-[hsl(var(--warning-soft))] text-[hsl(var(--warning-foreground))]',
        destructive: 'border-transparent bg-[hsl(var(--destructive-soft))] text-[hsl(var(--destructive-foreground-soft))]',
        info: 'border-transparent bg-[hsl(var(--info-soft))] text-[hsl(var(--info-foreground))]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
