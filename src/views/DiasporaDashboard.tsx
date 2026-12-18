import React from 'react';
import {
  Activity,
  ArrowRight,
  BadgeCheck,
  Building2,
  Calendar,
  Droplet,
  HeartPulse,
  Home,
  MapPin,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  CareTask,
  Companion,
  Currency,
  DiasporaUser,
  Language,
  ParentProfile,
  ServiceCategory,
} from '../types';
import { SERVICES_CATALOG, SUBSCRIPTION_PLANS } from '../data/seedData';
import { formatDualDate } from '../utils/bsDate';
import { formatCurrency } from '../utils/currency';
import { t } from '../utils/i18n';
import { StatusBadge } from '../components/StatusBadge';

interface DiasporaDashboardProps {
  user: DiasporaUser;
  parents: ParentProfile[];
  tasks: CareTask[];
  companions: Companion[];
  currency: Currency;
  lang: Language;
  onBookService: (serviceId?: string, parentId?: string) => void;
  onOpenTimeline: (taskId: string) => void;
  onOpenServices: (category?: ServiceCategory) => void;
  onOpenParents: () => void;
}

export const DiasporaDashboard: React.FC<DiasporaDashboardProps> = ({
  user,
  parents,
  tasks,
  companions,
  currency,
  lang,
  onBookService,
  onOpenTimeline,
  onOpenServices,
  onOpenParents,
}) => {
  const activeTask = tasks.find((tk) => tk.status === 'in_progress' || tk.status === 'arrived') ||
    tasks.find((tk) => tk.status !== 'completed');
  const recentProofTasks = tasks.filter((tk) => tk.proofPhotos.length > 0 || tk.status === 'completed');
  const activePlan = SUBSCRIPTION_PLANS.find((p) => p.id === user.activePlanId);

  return (
    <div className="space-y-6 pb-8">
      {/* Greeting & Subscription Pill */}
      <section className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              {user.location} • Nepal Care Hub
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-[#1C1917]">
              Namaste, {user.name.split(' ')[0]} 🙏
            </h1>
            <p className="mt-0.5 text-xs text-stone-500">
              {formatDualDate('2026-12-19', lang)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activePlan && (
              <button
                type="button"
                onClick={() => onOpenServices()}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#0F766E]/25 bg-[#0F766E]/8 px-3 py-1.5 text-xs font-bold text-[#0F766E]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                {lang === 'ne' ? activePlan.nameNe : activePlan.name}
              </button>
            )}
            <button
              type="button"
              onClick={() => onBookService()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#115E59]"
            >
              <Plus className="h-4 w-4" />
              {t(lang, 'bookNow')}
            </button>
          </div>
        </div>
      </section>

      {/* Active Task Live Banner */}
      {activeTask && (
        <section
          onClick={() => onOpenTimeline(activeTask.id)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && onOpenTimeline(activeTask.id)}
          className="cursor-pointer rounded-3xl border border-[#0F766E]/30 bg-gradient-to-br from-[#0F766E] to-[#115E59] p-5 text-white shadow-md transition hover:shadow-lg"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#F59E0B]" />
              {t(lang, 'activeTaskBanner')}
            </span>
            <span className="text-xs font-medium text-teal-100">
              {formatDualDate(activeTask.scheduledDateIso, lang)}
            </span>
          </div>

          <h2 className="mt-3 text-lg font-bold leading-snug">
            {lang === 'ne' ? activeTask.serviceTitleNe : activeTask.serviceTitle}
          </h2>
          <p className="mt-1 text-xs text-teal-100">
            {parents.find((p) => p.id === activeTask.parentId)?.name} •{' '}
            {activeTask.milestones[activeTask.milestones.length - 1]?.note}
          </p>

          <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
            <div className="flex items-center gap-2 text-xs">
              <BadgeCheck className="h-4 w-4 text-[#F59E0B]" />
              <span>
                {companions.find((c) => c.id === activeTask.companionId)?.name || 'Assigning Companion...'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FDE68A]">
              {t(lang, 'viewTimeline')} <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </section>
      )}

      {/* Parent Care Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C1917]">{t(lang, 'parentCareCard')}</h2>
          <button
            type="button"
            onClick={onOpenParents}
            className="text-xs font-bold text-[#0F766E] hover:underline"
          >
            {t(lang, 'medicalVault')} →
          </button>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          {parents.map((parent) => {
            const urgentRefill = parent.medications.find((m) => m.remainingDays <= 5);
            return (
              <div
                key={parent.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0F766E]/10 text-base font-bold text-[#0F766E]">
                        {parent.avatarInitials}
                      </div>
                      <div>
                        <h3 className="font-bold text-[#1C1917]">
                          {lang === 'ne' ? parent.nameNe : parent.name}
                        </h3>
                        <p className="text-xs text-stone-500">
                          {parent.relationship} • Age {parent.age}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                      <Droplet className="h-3 w-3" /> {parent.bloodGroup}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-stone-600">
                    <p className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span>
                        {parent.city} — {parent.tole}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                      <span className="truncate">{parent.primaryHospital}</span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#D97706]" />
                      <span>
                        {parent.emergencyContactName}: {parent.emergencyContactPhone}
                      </span>
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {parent.chronicConditions.map((cond) => (
                      <span
                        key={cond}
                        className="rounded-lg bg-[#FAF9F6] border border-[#E7E5E4] px-2 py-0.5 text-[11px] font-medium text-stone-700"
                      >
                        {cond}
                      </span>
                    ))}
                  </div>

                  <p className="mt-2.5 rounded-xl bg-[#FAF9F6] p-2.5 text-xs italic text-stone-600">
                    “{parent.quickHealthNotes}”
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E7E5E4] pt-3">
                  {urgentRefill ? (
                    <span className="text-[11px] font-bold text-[#B45309]">
                      ⚠ {urgentRefill.name} ({urgentRefill.remainingDays}d left)
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-emerald-700">✓ Meds on track</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onBookService(undefined, parent.id)}
                    className="rounded-xl bg-[#0F766E]/10 px-3 py-1.5 text-xs font-bold text-[#0F766E] transition hover:bg-[#0F766E] hover:text-white"
                  >
                    Book for {parent.name.split(' ')[0]}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick-Book Categories */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#1C1917]">{t(lang, 'quickBookTitle')}</h2>
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => onOpenServices('healthcare')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white p-3.5 text-center shadow-xs transition hover:border-[#0F766E]/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-[#0F766E]">
              <HeartPulse className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-[#1C1917]">{t(lang, 'catHealthcare')}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenServices('home')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white p-3.5 text-center shadow-xs transition hover:border-[#D97706]/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
              <Home className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-[#1C1917]">{t(lang, 'catHome')}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenServices('errands')}
            className="flex flex-col items-center gap-2 rounded-2xl border border-[#E7E5E4] bg-white p-3.5 text-center shadow-xs transition hover:border-[#0F766E]/40"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <span className="text-xs font-bold text-[#1C1917]">{t(lang, 'catErrands')}</span>
          </button>
        </div>

        {/* Popular quick-book cards */}
        <div className="grid gap-2.5 sm:grid-cols-3">
          {SERVICES_CATALOG.filter((s) => s.popular).map((srv) => (
            <div
              key={srv.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E7E5E4] bg-white p-3.5"
            >
              <div>
                <h3 className="text-sm font-bold text-[#1C1917]">
                  {lang === 'ne' ? srv.titleNe : srv.title}
                </h3>
                <p className="mt-1 text-xs text-stone-500 line-clamp-2">
                  {lang === 'ne' ? srv.descriptionNe : srv.description}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#E7E5E4]">
                <span className="text-xs font-bold text-[#0F766E]">
                  {formatCurrency(srv.basePriceUsd, currency)}
                </span>
                <button
                  type="button"
                  onClick={() => onBookService(srv.id)}
                  className="rounded-lg bg-[#D97706] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#B45309]"
                >
                  Book
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Proof-of-Care Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#1C1917]">{t(lang, 'recentProofFeed')}</h2>
          <Activity className="h-4 w-4 text-[#0F766E]" />
        </div>

        <div className="space-y-3">
          {recentProofTasks.map((task) => {
            const parent = parents.find((p) => p.id === task.parentId);
            const companion = companions.find((c) => c.id === task.companionId);
            return (
              <div
                key={task.id}
                onClick={() => onOpenTimeline(task.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onOpenTimeline(task.id)}
                className="cursor-pointer rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs transition hover:border-[#0F766E]/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge status={task.status} lang={lang} />
                  <span className="flex items-center gap-1 text-xs font-medium text-stone-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDualDate(task.scheduledDateIso, lang)}
                  </span>
                </div>

                <h3 className="mt-2.5 font-bold text-[#1C1917]">
                  {lang === 'ne' ? task.serviceTitleNe : task.serviceTitle}
                </h3>
                <p className="text-xs text-stone-500">
                  {parent?.name} • Companion: {companion?.name || 'Pending'}
                </p>

                {task.summaryNote && (
                  <p className="mt-2 rounded-xl bg-[#FAF9F6] p-2.5 text-xs text-stone-700">
                    “{task.summaryNote}”
                  </p>
                )}

                {task.proofPhotos.length > 0 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
                    {task.proofPhotos.map((ph) => (
                      <div
                        key={ph.id}
                        className="w-36 shrink-0 overflow-hidden rounded-xl border border-[#E7E5E4] bg-[#FAF9F6]"
                      >
                        <img
                          src={ph.imageUrl}
                          alt={ph.label}
                          className="h-20 w-full object-cover"
                        />
                        <p className="truncate px-2 py-1 text-[10px] font-semibold text-stone-700">
                          {lang === 'ne' ? ph.labelNe : ph.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
