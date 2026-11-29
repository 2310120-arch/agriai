import type { ReactNode } from 'react';
import { Sprout } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="agri-card p-8 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-11 w-11 rounded-full bg-[#F1F5EE] text-[#14532D] flex items-center justify-center">
        <Sprout className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold text-[#1F2937]">{title}</h3>
      <p className="text-sm text-[#4B5563] max-w-md">{description}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}
