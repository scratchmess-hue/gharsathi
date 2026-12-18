import React from 'react';
import { Language, TaskStatus } from '../types';
import { t } from '../utils/i18n';

interface StatusBadgeProps {
  status: TaskStatus;
  lang: Language;
}

const STATUS_STYLES: Record<TaskStatus, string> = {
  booked: 'bg-stone-100 text-stone-700 border-stone-200',
  assigned: 'bg-amber-50 text-amber-800 border-amber-200',
  arrived: 'bg-sky-50 text-sky-800 border-sky-200',
  in_progress: 'bg-[#0F766E]/10 text-[#0F766E] border-[#0F766E]/25',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, lang }) => {
  const labelMap: Record<TaskStatus, string> = {
    booked: t(lang, 'milestoneBooked'),
    assigned: t(lang, 'milestoneAssigned'),
    arrived: t(lang, 'milestoneArrived'),
    in_progress: t(lang, 'milestoneInProgress'),
    completed: t(lang, 'milestoneCompleted'),
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {status === 'in_progress' && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#0F766E]" />
      )}
      {labelMap[status]}
    </span>
  );
};
