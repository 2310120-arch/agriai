import type { ReactNode } from 'react';
import type { DataSource } from '../../lib/schemas';
import { DataSourceBadge } from './DataSourceBadge';

interface KpiCardProps {
  label: string;
  value: string;
  subtext?: string;
  source: DataSource;
  icon?: ReactNode;
}

export function KpiCard({ label, value, subtext, source, icon }: KpiCardProps) {
  return (
    <div className="agri-card p-5 flex flex-col justify-between gap-3">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-[#4B5563] leading-snug">{label}</span>
        <DataSourceBadge source={source} />
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#1F2937] tabular-nums">
          {value}
        </div>
        {icon && <div className="text-[#14532D] opacity-80 shrink-0">{icon}</div>}
      </div>
      {subtext && <p className="text-xs text-[#4B5563] leading-relaxed">{subtext}</p>}
    </div>
  );
}
