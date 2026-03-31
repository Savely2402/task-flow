import { cn } from '../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-[1rem] bg-[linear-gradient(90deg,hsl(var(--muted)),hsl(var(--muted)/0.65),hsl(var(--muted)))] bg-[length:200%_100%]', className)} />;
}
