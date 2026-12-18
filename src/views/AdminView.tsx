import React, { useState } from 'react';
import {
  BadgeCheck,
  BarChart3,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { CareTask, Companion, Currency, Language, ParentProfile, TaskStatus } from '../types';
import { formatDualDate } from '../utils/bsDate';
import { convertFromUsd, formatCurrency, formatNpr } from '../utils/currency';
import { t } from '../utils/i18n';
import { StatusBadge } from '../components/StatusBadge';

interface AdminViewProps {
  tasks: CareTask[];
  companions: Companion[];
  parents: ParentProfile[];
  currency: Currency;
  lang: Language;
  subTab: 'dispatch' | 'vetting' | 'metrics';
  onAssignCompanion: (taskId: string, companionId: string) => void;
  onToggleCompanionStatus: (companionId: string) => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  tasks,
  companions,
  parents,
  currency,
  lang,
  subTab,
  onAssignCompanion,
  onToggleCompanionStatus,
}) => {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');

  const filteredTasks =
    statusFilter === 'all' ? tasks : tasks.filter((tk) => tk.status === statusFilter);

  const approvedCompanions = companions.filter((c) => c.activeStatus === 'approved');
  const completedCount = tasks.filter((tk) => tk.status === 'completed').length;
  const totalPendingNpr = companions.reduce((sum, c) => sum + c.pendingPayoutNpr, 0);
  const avgRating = (
    companions.reduce((sum, c) => sum + c.rating, 0) / Math.max(1, companions.length)
  ).toFixed(2);
  const mrrUsd = 4280; // Seeded active diaspora subscriptions MRR

  if (subTab === 'dispatch') {
    return (
      <div className="space-y-4 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'dispatchBoard')}</h1>
          <select
            aria-label="Filter bookings by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
            className="rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs font-bold text-[#1C1917]"
          >
            <option value="all">All Bookings ({tasks.length})</option>
            <option value="booked">Unassigned / Booked</option>
            <option value="assigned">Assigned</option>
            <option value="arrived">Arrived</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const parent = parents.find((p) => p.id === task.parentId);
            const slaOnTrack = task.companionId !== null || task.status === 'completed';
            return (
              <div
                key={task.id}
                className="rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-400">{task.id}</span>
                    <StatusBadge status={task.status} lang={lang} />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      slaOnTrack
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {slaOnTrack ? 'SLA: On Track' : 'SLA: Needs Dispatch'}
                  </span>
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#1C1917]">
                    {lang === 'ne' ? task.serviceTitleNe : task.serviceTitle}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {parent?.name} ({parent?.city}) • {formatDualDate(task.scheduledDateIso, lang)} •{' '}
                    {formatCurrency(task.priceUsd, currency)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E5E4] pt-3">
                  <span className="text-xs font-semibold text-stone-600">
                    {t(lang, 'assignCompanion')}:
                  </span>
                  <select
                    aria-label={`Assign companion for ${task.id}`}
                    value={task.companionId || ''}
                    disabled={task.status === 'completed'}
                    onChange={(e) => {
                      if (e.target.value) onAssignCompanion(task.id, e.target.value);
                    }}
                    className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-1.5 text-xs font-bold text-[#1C1917] disabled:opacity-60"
                  >
                    <option value="">-- Select Vetted Companion --</option>
                    {approvedCompanions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.city.split(' ')[0]} • {c.rating}★)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (subTab === 'vetting') {
    return (
      <div className="space-y-4 pb-8">
        <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'vettingDirectory')}</h1>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {companions.map((comp) => {
            const isApproved = comp.activeStatus === 'approved';
            return (
              <div
                key={comp.id}
                className="rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      style={{ backgroundColor: comp.avatarColor }}
                      className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold text-white"
                    >
                      {comp.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')}
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <h2 className="font-bold text-[#1C1917]">{comp.name}</h2>
                        <BadgeCheck className="h-4 w-4 text-[#0F766E]" />
                      </div>
                      <p className="text-xs text-[#0F766E]">{comp.specialty}</p>
                      <p className="text-[11px] text-stone-500">
                        {comp.city} • {comp.phone}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      isApproved
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {comp.activeStatus}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1 font-semibold text-stone-700">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
                    {t(lang, 'verifiedId')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF9F6] border border-[#E7E5E4] px-2.5 py-1 font-semibold text-stone-700">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" />
                    {t(lang, 'policeCleared')}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#E7E5E4] pt-3">
                  <span className="text-xs text-stone-500">
                    Areas: {comp.serviceAreas.slice(0, 2).join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleCompanionStatus(comp.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      isApproved
                        ? 'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                        : 'bg-[#0F766E] text-white hover:bg-[#115E59]'
                    }`}
                  >
                    {isApproved ? t(lang, 'suspend') : t(lang, 'approve')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-8">
      <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'businessMetrics')}</h1>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Active Diaspora Subscriptions</span>
            <Users className="h-4 w-4 text-[#0F766E]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">64</p>
          <p className="mt-1 text-xs text-emerald-700">+14% vs last month (AU, US, UK)</p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Monthly Recurring Revenue</span>
            <BarChart3 className="h-4 w-4 text-[#0F766E]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#0F766E]">
            ${mrrUsd.toLocaleString('en-US')}
          </p>
          <p className="mt-1 text-xs text-stone-500">
            ≈ {formatNpr(convertFromUsd(mrrUsd, 'NPR'))} / month
          </p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Tasks Completed This Month</span>
            <CheckCircle2 className="h-4 w-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">{128 + completedCount}</p>
          <p className="mt-1 text-xs text-stone-500">{tasks.length} active demo tasks in queue</p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Avg Proof-of-Care Rating</span>
            <Star className="h-4 w-4 fill-[#D97706] text-[#D97706]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#D97706]">{avgRating} ★</p>
          <p className="mt-1 text-xs text-stone-500">99.2% photo &amp; receipt verification</p>
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Pending NPR Payouts</span>
            <ShieldAlert className="h-4 w-4 text-[#D97706]" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-[#1C1917]">{formatNpr(totalPendingNpr)}</p>
          <p className="mt-1 text-xs text-stone-500">Across {companions.length} Nepal companions</p>
        </div>
      </div>
    </div>
  );
};
