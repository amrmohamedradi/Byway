import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center animate-fade-up">
    <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-ink-100 text-ink-500" aria-hidden="true">
      {icon}
    </div>
    <h3 className="text-lg font-bold">{title}</h3>
    {description && <p className="mt-2 text-[15px] leading-relaxed text-ink-500">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
