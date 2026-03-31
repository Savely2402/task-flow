import type { PropsWithChildren, ReactNode } from 'react';

import { Label } from './label';

interface FormFieldProps extends PropsWithChildren {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  action?: ReactNode;
}

export function FormField({ label, htmlFor, hint, error, action, children }: FormFieldProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={htmlFor}>{label}</Label>
        {action}
      </div>
      {children}
      {error ? <p className="text-xs font-medium text-[hsl(var(--destructive))]">{error}</p> : null}
      {!error && hint ? <p className="text-xs text-[hsl(var(--muted-foreground))]">{hint}</p> : null}
    </div>
  );
}
