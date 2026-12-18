import React from 'react';
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  FileText,
  Languages,
  MessageSquareHeart,
  Phone,
  Receipt,
  Share2,
  Star,
  Volume2,
} from 'lucide-react';
import { CareTask, Companion, Currency, Language, ParentProfile, TaskStatus } from '../types';
import { formatDualDate, formatTimeShort } from '../utils/bsDate';
import { formatCurrency, formatNpr } from '../utils/currency';
import { t } from '../utils/i18n';
import { buildWhatsAppSummary } from '../utils/whatsappShare';
import { StatusBadge } from '../components/StatusBadge';

interface ProofTimelineViewProps {
  tasks: CareTask[];
  selectedTaskId: string;
  onSelectTask: (taskId: string) => void;
  parents: ParentProfile[];
  companions: Companion[];
  currency: Currency;
  lang: Language;
  onRateTask: (taskId: string, rating: number) => void;
  onNotify: (msg: string) => void;
}

const ORDERED_MILESTONES: TaskStatus[] = [
  'booked',
  'assigned',
  'arrived',
  'in_progress',
  'completed',
];

export const ProofTimelineView: React.FC<ProofTimelineViewProps> = ({
  tasks,
  selectedTaskId,
  onSelectTask,
  parents,
  companions,
  currency,
  lang,
  onRateTask,
  onNotify,
}) => {
  const task = tasks.find((tk) => tk.id === selectedTaskId) || tasks[0];
  if (!task) {
    return (
      <div className="rounded-3xl border border-[#E7E5E4] bg-white p-8 text-center text-sm text-stone-500">
        {t(lang, 'noTasksYet')}
      </div>
    );
  }

  const parent = parents.find((p) => p.id === task.parentId);
  const companion = companions.find((c) => c.id === task.companionId);
  const currentStepIdx = ORDERED_MILESTONES.indexOf(task.status);
  const totalExpensesNpr = task.expenses.reduce((sum, e) => sum + e.amountNpr, 0);

  const milestoneLabels: Record<TaskStatus, string> = {
    booked: t(lang, 'milestoneBooked'),
    assigned: t(lang, 'milestoneAssigned'),
    arrived: t(lang, 'milestoneArrived'),
    in_progress: t(lang, 'milestoneInProgress'),
    completed: t(lang, 'milestoneCompleted'),
  };

  const handleShareWhatsApp = async () => {
    const text = buildWhatsAppSummary(task, parent, companion, currency);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      }
      onNotify(t(lang, 'copiedWhatsApp'));
    } catch {
      onNotify(t(lang, 'copiedWhatsApp'));
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'proofTimelineTitle')}</h1>
        <button
          type="button"
          data-testid="share-whatsapp-btn"
          onClick={handleShareWhatsApp}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
        >
          <Share2 className="h-3.5 w-3.5" />
          {t(lang, 'shareWhatsApp')}
        </button>
      </div>

      {/* Task Selector Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {tasks.map((tk) => {
          const active = tk.id === task.id;
          return (
            <button
              key={tk.id}
              type="button"
              onClick={() => onSelectTask(tk.id)}
              className={`shrink-0 rounded-2xl border px-3.5 py-2 text-left transition ${
                active
                  ? 'border-[#0F766E] bg-[#0F766E] text-white shadow-xs'
                  : 'border-[#E7E5E4] bg-white text-stone-700 hover:border-stone-300'
              }`}
            >
              <span className="block text-[10px] font-bold uppercase opacity-80">{tk.id}</span>
              <span className="block max-w-[180px] truncate text-xs font-bold">
                {lang === 'ne' ? tk.serviceTitleNe : tk.serviceTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Task Header Card */}
      <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={task.status} lang={lang} />
          <span className="text-xs font-semibold text-stone-500">
            {formatDualDate(task.scheduledDateIso, lang)} • {task.timeSlot}
          </span>
        </div>

        <h2 className="mt-3 text-lg font-bold text-[#1C1917]">
          {lang === 'ne' ? task.serviceTitleNe : task.serviceTitle}
        </h2>
        <p className="mt-0.5 text-xs text-stone-600">
          For <span className="font-bold text-[#1C1917]">{parent?.name}</span> ({parent?.city}) • Fee:{' '}
          <span className="font-bold text-[#0F766E]">{formatCurrency(task.priceUsd, currency)}</span>
        </p>

        {task.specialInstructions && (
          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
            <span className="font-bold">{t(lang, 'specialInstructions')}: </span>
            {task.specialInstructions}
          </div>
        )}
      </div>

      {/* Assigned Companion Trust Card */}
      {companion && (
        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                style={{ backgroundColor: companion.avatarColor }}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold text-white"
              >
                {companion.name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-[#1C1917]">
                    {lang === 'ne' ? companion.nameNe : companion.name}
                  </h3>
                  <BadgeCheck className="h-4 w-4 text-[#0F766E]" />
                </div>
                <p className="text-xs font-medium text-[#0F766E]">
                  {lang === 'ne' ? companion.specialtyNe : companion.specialty}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                  <span className="inline-flex items-center gap-1 font-bold text-[#D97706]">
                    <Star className="h-3.5 w-3.5 fill-[#D97706] text-[#D97706]" />
                    {companion.rating} ({companion.completedVisits} visits)
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Languages className="h-3.5 w-3.5" />
                    {companion.languages.join(', ')}
                  </span>
                </div>
              </div>
            </div>
            <a
              href={`tel:${companion.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs font-bold text-[#1C1917] hover:border-[#0F766E]"
            >
              <Phone className="h-3.5 w-3.5 text-[#0F766E]" />
              Call
            </a>
          </div>
        </div>
      )}

      {/* Vertical Milestone Tracker */}
      <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs">
        <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-stone-500">
          Live Status Milestones
        </h3>
        <div className="space-y-4">
          {ORDERED_MILESTONES.map((stepStatus, index) => {
            const event = task.milestones.find((m) => m.status === stepStatus);
            const reached = index <= currentStepIdx;
            const isCurrent = index === currentStepIdx;
            return (
              <div key={stepStatus} className="relative flex gap-3.5">
                {index < ORDERED_MILESTONES.length - 1 && (
                  <div
                    className={`absolute left-[11px] top-6 h-[calc(100%+4px)] w-0.5 ${
                      index < currentStepIdx ? 'bg-[#0F766E]' : 'bg-stone-200'
                    }`}
                  />
                )}
                <div className="relative z-10 mt-0.5">
                  {reached ? (
                    <CheckCircle2
                      className={`h-6 w-6 ${
                        isCurrent ? 'text-[#D97706]' : 'text-[#0F766E]'
                      } fill-white`}
                    />
                  ) : (
                    <Circle className="h-6 w-6 text-stone-300 fill-white" />
                  )}
                </div>
                <div className="flex-1 pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-sm font-bold ${
                        reached ? 'text-[#1C1917]' : 'text-stone-400'
                      }`}
                    >
                      {milestoneLabels[stepStatus]}
                    </span>
                    {event && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-500">
                        <Clock className="h-3 w-3" />
                        {formatTimeShort(event.timestampIso)}
                      </span>
                    )}
                  </div>
                  {event && <p className="mt-0.5 text-xs text-stone-600">{event.note}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Proof Photo Gallery */}
      <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
            <Camera className="h-4 w-4 text-[#0F766E]" />
            {t(lang, 'proofGallery')} ({task.proofPhotos.length})
          </h3>
        </div>
        {task.proofPhotos.length === 0 ? (
          <p className="rounded-2xl bg-[#FAF9F6] p-4 text-center text-xs text-stone-500">
            Photos will appear here as soon as the companion checks in and uploads proof.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {task.proofPhotos.map((photo) => (
              <div
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6]"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.label}
                  className="h-44 w-full object-cover"
                />
                <div className="p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1C1917]">
                      {lang === 'ne' ? photo.labelNe : photo.label}
                    </span>
                    <span className="text-[10px] font-medium text-stone-500">
                      {formatTimeShort(photo.timestampIso)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-stone-600">{photo.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expense Ledger + Summary Note */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
            <Receipt className="h-4 w-4 text-[#D97706]" />
            {t(lang, 'expenseLedger')}
          </h3>
          {task.expenses.length === 0 ? (
            <p className="text-xs text-stone-500">No local expenses logged yet.</p>
          ) : (
            <div className="space-y-2">
              {task.expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-start justify-between gap-2 rounded-xl bg-[#FAF9F6] p-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#1C1917]">{exp.description}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700">
                      <FileText className="h-3 w-3" /> VAT / Receipt verified
                    </span>
                  </div>
                  <span className="shrink-0 font-bold text-[#0F766E]">
                    {formatNpr(exp.amountNpr)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#E7E5E4] pt-2 text-xs font-bold">
                <span>Total Local Expenses</span>
                <span className="text-[#0F766E]">{formatNpr(totalExpensesNpr)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#1C1917]">
            <MessageSquareHeart className="h-4 w-4 text-[#0F766E]" />
            {t(lang, 'companionSummary')}
          </h3>
          {task.summaryNote ? (
            <p className="rounded-2xl bg-[#FAF9F6] p-3 text-xs leading-relaxed text-stone-700">
              “{task.summaryNote}”
            </p>
          ) : (
            <p className="text-xs text-stone-500">Summary note pending visit completion.</p>
          )}

          {task.voiceTranscriptNote && (
            <div className="rounded-2xl border border-[#0F766E]/20 bg-[#0F766E]/5 p-3 text-xs text-[#115E59]">
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <Volume2 className="h-3.5 w-3.5" /> Voice Transcript
              </div>
              {task.voiceTranscriptNote}
            </div>
          )}

          {task.status === 'completed' && (
            <div className="border-t border-[#E7E5E4] pt-3">
              <p className="mb-1.5 text-xs font-bold text-stone-600">Rate this Proof-of-Care</p>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => onRateTask(task.id, star)}
                    aria-label={`Rate ${star} stars`}
                    className="p-1 transition hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        (task.rating || 0) >= star
                          ? 'fill-[#D97706] text-[#D97706]'
                          : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
