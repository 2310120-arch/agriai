import { Bot, Calculator, Database, Radio, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { DataSource } from '../../lib/schemas';

interface DataSourceBadgeProps {
  source: DataSource;
  className?: string;
}

const STYLES: Record<DataSource, { bg: string; text: string; border: string }> = {
  live: {
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#14532D]',
    border: 'border-[#86EFAC]',
  },
  ai: {
    bg: 'bg-[#E6F4EA]',
    text: 'text-[#14532D]',
    border: 'border-[#A7F3D0]',
  },
  demo: {
    bg: 'bg-[#FEF9C3]',
    text: 'text-[#713F12]',
    border: 'border-[#FDE047]',
  },
  sample: {
    bg: 'bg-[#FEF3C7]',
    text: 'text-[#78350F]',
    border: 'border-[#FCD34D]',
  },
  estimate: {
    bg: 'bg-[#F1F5EE]',
    text: 'text-[#1F2937]',
    border: 'border-[#CBD5C5]',
  },
};

export function DataSourceBadge({ source, className = '' }: DataSourceBadgeProps) {
  const { t } = useTranslation();
  const s = STYLES[source];

  const Icon =
    source === 'live'
      ? Radio
      : source === 'ai'
        ? Sparkles
        : source === 'estimate'
          ? Calculator
          : source === 'sample'
            ? Database
            : Bot;

  const labelKey =
    source === 'live'
      ? 'badges.live'
      : source === 'ai'
        ? 'badges.ai'
        : source === 'sample'
          ? 'badges.sample'
          : source === 'estimate'
            ? 'badges.estimate'
            : 'badges.demo';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap shrink-0 ${s.bg} ${s.text} ${s.border} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{t(labelKey)}</span>
    </span>
  );
}
