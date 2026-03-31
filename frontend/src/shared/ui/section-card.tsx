import type { PropsWithChildren } from 'react';

import { cn } from '../lib/cn';
import { Card } from './card';

interface SectionCardProps extends PropsWithChildren {
  className?: string;
}

export function SectionCard({ children, className }: SectionCardProps) {
  return <Card className={cn('p-5 sm:p-6', className)}>{children}</Card>;
}
