import type { ReactNode } from 'react';

export function AuthHeading({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6 grid gap-1">
      <h1>{title}</h1>
      <p className="text-muted">{children}</p>
    </div>
  );
}

export const linkClass = 'font-medium text-green underline-offset-4 hover:underline';
