import type { SelectHTMLAttributes } from 'react';

import { cn } from '../lib/cn';

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
}

export function FormSelect({ label, className, children, ...props }: FormSelectProps) {
  return (
    <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <select
        {...props}
        className={cn(
          'rounded-2xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-200',
          className,
        )}
      >
        {children}
      </select>
    </label>
  );
}
