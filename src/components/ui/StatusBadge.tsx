import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type SemanticStatus = 'optimal' | 'watch' | 'critical' | 'low' | 'moderate' | 'high';

interface StatusBadgeProps {
  status: SemanticStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const { t } = useTranslation();

  const isGood = status === 'optimal' || status === 'low';
  const isCritical = status === 'critical' || status === 'high';

  const palette = isGood
    ? 'bg-[#DCFCE7] text-[#14532D] border-[#86EFAC]'
    : isCritical
      ? 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]'
      : 'bg-[#FEF9C3] text-[#854D0E] border-[#FDE047]';

  const Icon = isGood ? CheckCircle2 : isCritical ? ShieldAlert : AlertTriangle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap shrink-0 ${palette} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{t(`status.${status}`)}</span>
    </span>
  );
}
