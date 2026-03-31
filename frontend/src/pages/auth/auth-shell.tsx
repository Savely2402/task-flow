import { NotebookPen } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { Card, CardContent } from '../../shared/ui/card';

interface AuthShellProps extends PropsWithChildren {
  title: string;
  description: string;
  footerPrompt: string;
  footerLinkLabel: string;
  footerLinkTo: string;
  footerHint?: ReactNode;
}

export function AuthShell({
  title,
  description,
  footerPrompt,
  footerLinkLabel,
  footerLinkTo,
  footerHint,
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(8,145,178,0.12),transparent_30%),linear-gradient(180deg,#f8fbfd_0%,#eef4f8_100%)] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="w-full max-w-[29rem]">
          <div className="mb-5 flex items-center justify-center gap-3 text-center">
            <div className="flex size-11 items-center justify-center rounded-[1.2rem] bg-[linear-gradient(145deg,hsl(var(--primary)),hsl(var(--primary-strong)))] text-[hsl(var(--primary-foreground))] shadow-[0_18px_44px_-24px_hsl(var(--primary)/0.65)]">
              <NotebookPen className="size-5" />
            </div>
            <div className="text-left">
              <div className="text-[0.72rem] font-bold uppercase tracking-[0.28em] text-[hsl(var(--muted-foreground))]">
                TaskFlow
              </div>
              <div className="text-sm font-medium text-[hsl(var(--foreground))]">Личный контур задач</div>
            </div>
          </div>

          <Card className="border-[hsl(var(--border))] bg-[rgba(255,255,255,0.94)] shadow-[0_30px_90px_-48px_rgba(15,23,42,0.42)]">
            <CardContent className="p-7 sm:p-9">
              <div className="space-y-2 text-center">
                <h1 className="text-3xl font-semibold tracking-[-0.05em] text-[hsl(var(--foreground))] sm:text-[2.15rem]">
                  {title}
                </h1>
                <p className="text-sm leading-6 text-[hsl(var(--muted-foreground))] sm:text-[0.95rem]">
                  {description}
                </p>
              </div>

              {footerHint ? (
                <div className="mt-5 rounded-[1.2rem] border border-[hsl(var(--border)/0.8)] bg-[hsl(var(--secondary)/0.55)] px-4 py-3 text-sm text-[hsl(var(--muted-foreground))]">
                  {footerHint}
                </div>
              ) : null}

              <div className="mt-8">{children}</div>

              <p className="mt-7 text-center text-sm text-[hsl(var(--muted-foreground))]">
                {footerPrompt}{' '}
                <Link
                  to={footerLinkTo}
                  className="font-semibold text-[hsl(var(--primary))] transition hover:text-[hsl(var(--primary-strong))]"
                >
                  {footerLinkLabel}
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
