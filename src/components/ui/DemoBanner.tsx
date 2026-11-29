import { Info } from 'lucide-react';
import type { ReactNode } from 'react';
import type { DataSource } from '../../lib/schemas';
import { DataSourceBadge } from './DataSourceBadge';

interface DemoBannerProps {
  message: string;
  source?: DataSource;
  action?: ReactNode;
}

export function DemoBanner({ message, source = 'sample', action }: DemoBannerProps) {
  const isEstimate = source === 'estimate';
  const style = isEstimate
    ? 'bg-[#F1F5EE] border-[#CBD5C5] text-[#1F2937]'
    : 'bg-[#FFFBEB] border-[#FDE68A] text-[#78350F]';

  return (
    <div
      role="status"
      className={`rounded-xl border px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${style}`}
    >
      <div className="flex items-start sm:items-center gap-2.5 text-sm">
        <Info className="h-4 w-4 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
        <div className="flex flex-wrap items-center gap-2">
          <DataSourceBadge source={source} />
          <span className="leading-snug">{message}</span>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
