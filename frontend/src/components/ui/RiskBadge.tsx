import { RiskLevel, TrendDirection } from '@/types';
import clsx from 'clsx';

interface RiskBadgeProps {
  level: RiskLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

const riskConfig = {
  low: { label: 'Low Risk', dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  medium: { label: 'Medium Risk', dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  high: { label: 'High Risk', dot: 'bg-rose-500', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' }
};

export function RiskBadge({ level, showLabel = true, size = 'md' }: RiskBadgeProps) {
  const c = riskConfig[level];
  return (
    <span className={clsx(
      'inline-flex items-center gap-1.5 rounded-full font-medium border',
      c.bg, c.text, c.border,
      size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
    )}>
      <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', c.dot)} />
      {showLabel && c.label}
    </span>
  );
}

interface TrendBadgeProps {
  trend: TrendDirection;
}

const trendConfig = {
  improving: { label: 'Improving', icon: '↑', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  declining: { label: 'Declining', icon: '↓', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
  stable: { label: 'Stable', icon: '→', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' }
};

export function TrendBadge({ trend }: TrendBadgeProps) {
  const c = trendConfig[trend];
  return (
    <span className={clsx(
      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border',
      c.bg, c.text, c.border
    )}>
      <span className="font-bold">{c.icon}</span>
      {c.label}
    </span>
  );
}
