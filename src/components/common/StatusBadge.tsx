import React from 'react';

export type BadgeVariant =
  | 'present'
  | 'absent'
  | 'completed'
  | 'pending'
  | 'active'
  | 'inactive'
  | 'on_leave'
  | 'warning'
  | 'critical'
  | 'normal'
  | 'regular'
  | 'extra';

interface StatusBadgeProps {
  status: string;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  variant,
  className = '',
  dot = true,
}) => {
  const norm = (variant || status.toLowerCase()) as BadgeVariant;

  const styles: Record<BadgeVariant, { bg: string; text: string; dotColor: string; label: string }> = {
    present: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', dotColor: 'bg-emerald-500', label: 'Present' },
    absent: { bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700', dotColor: 'bg-rose-500', label: 'Absent' },
    completed: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', dotColor: 'bg-emerald-500', label: 'Completed' },
    pending: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', dotColor: 'bg-amber-500', label: 'Pending' },
    active: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', dotColor: 'bg-blue-500', label: 'Active' },
    inactive: { bg: 'bg-slate-100 border-slate-200', text: 'text-slate-600', dotColor: 'bg-slate-400', label: 'Inactive' },
    on_leave: { bg: 'bg-purple-50 border-purple-200', text: 'text-purple-700', dotColor: 'bg-purple-500', label: 'On Leave' },
    normal: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-700', dotColor: 'bg-emerald-500', label: 'Normal (≥75%)' },
    warning: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-700', dotColor: 'bg-amber-500', label: 'Shortage Warning (<75%)' },
    critical: { bg: 'bg-rose-50 border-rose-200', text: 'text-rose-700', dotColor: 'bg-rose-500', label: 'Critical Shortage (<60%)' },
    regular: { bg: 'bg-indigo-50 border-indigo-200', text: 'text-indigo-700', dotColor: 'bg-indigo-500', label: 'Regular' },
    extra: { bg: 'bg-violet-50 border-violet-200', text: 'text-violet-700', dotColor: 'bg-violet-500', label: 'Extra Class' },
  };

  const style = styles[norm] || {
    bg: 'bg-slate-50 border-slate-200',
    text: 'text-slate-700',
    dotColor: 'bg-slate-400',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${style.bg} ${style.text} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${style.dotColor}`} />}
      <span>{style.label}</span>
    </span>
  );
};
