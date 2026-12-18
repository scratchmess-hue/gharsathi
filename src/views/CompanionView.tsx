import React, { useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CheckSquare,
  MapPin,
  Navigation,
  Phone,
  Plus,
  Receipt,
  Square,
  Star,
  Upload,
  Wallet,
} from 'lucide-react';
import {
  CareTask,
  Companion,
  Language,
  ParentProfile,
  PayoutRecord,
  TaskStatus,
} from '../types';
import { formatDualDate } from '../utils/bsDate';
import { formatNpr } from '../utils/currency';
import { t } from '../utils/i18n';
import { MOCK_PROOF_IMAGES } from '../utils/mockProofImages';
import { StatusBadge } from '../components/StatusBadge';

interface CompanionViewProps {
  companions: Companion[];
  activeCompanionId: string;
  onSelectCompanion: (id: string) => void;
  tasks: CareTask[];
  parents: ParentProfile[];
  payouts: PayoutRecord[];
  lang: Language;
  subTab: 'tasks' | 'wallet';
  onAdvanceStatus: (taskId: string, nextStatus: TaskStatus, milestoneNote: string) => void;
  onToggleChecklist: (taskId: string, itemId: string) => void;
  onAddProofPhoto: (taskId: string, label: string, imageUrl: string, caption: string) => void;
  onAddExpense: (taskId: string, description: string, amountNpr: number) => void;
  onCompleteWithSummary: (taskId: string, summaryNote: string) => void;
  onRequestPayout: (companionId: string) => void;
  onNotify: (msg: string) => void;
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  companions,
  activeCompanionId,
  onSelectCompanion,
  tasks,
  parents,
  payouts,
  lang,
  subTab,
  onAdvanceStatus,
  onToggleChecklist,
  onAddProofPhoto,
  onAddExpense,
  onCompleteWithSummary,
  onRequestPayout,
  onNotify,
}) => {
  const companion = companions.find((c) => c.id === activeCompanionId) || companions[0];
  const myTasks = tasks.filter((tk) => tk.companionId === companion.id);
  const myPayouts = payouts.filter((p) => p.companionId === companion.id);

  const [expenseDesc, setExpenseDesc] = useState<Record<string, string>>({});
  const [expenseAmt, setExpenseAmt] = useState<Record<string, string>>({});
  const [summaryDraft, setSummaryDraft] = useState<Record<string, string>>({});
  const [photoCaption, setPhotoCaption] = useState<Record<string, string>>({});

  const handleFileUpload = (taskId: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddProofPhoto(
          taskId,
          file.name.replace(/\.[^.]+$/, '') || 'Field Photo Proof',
          reader.result,
          photoCaption[taskId]?.trim() || 'Uploaded from Companion camera'
        );
        onNotify('Photo proof uploaded & synced to family timeline!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAttachMockPhoto = (taskId: string, category: string) => {
    const img =
      category === 'home'
        ? MOCK_PROOF_IMAGES.waterTank
        : category === 'healthcare'
        ? MOCK_PROOF_IMAGES.hospitalCheckin
        : MOCK_PROOF_IMAGES.medicinePack;
    onAddProofPhoto(
      taskId,
      'Verified Field Photo',
      img,
      photoCaption[taskId]?.trim() || 'Timestamped proof captured on-site in Nepal.'
    );
    onNotify('Sample camera proof attached!');
  };

  const handleLogExpense = (taskId: string) => {
    const desc = (expenseDesc[taskId] || '').trim();
    const amt = Number(expenseAmt[taskId]);
    if (!desc || !amt || amt <= 0) {
      onNotify('Enter expense description and valid NPR amount.');
      return;
    }
    onAddExpense(taskId, desc, amt);
    setExpenseDesc((prev) => ({ ...prev, [taskId]: '' }));
    setExpenseAmt((prev) => ({ ...prev, [taskId]: '' }));
    onNotify(`Logged NPR ${amt} expense.`);
  };

  const handleCompleteSubmit = (task: CareTask) => {
    const note = (summaryDraft[task.id] || task.summaryNote || '').trim();
    if (!note) {
      onNotify('Please write a short caring summary note for the family abroad.');
      return;
    }
    onCompleteWithSummary(task.id, note);
    onNotify('Visit marked Completed! Diaspora family feed updated.');
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Companion Switcher Header */}
      <div className="rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: companion.avatarColor }}
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-bold text-white"
            >
              {companion.name
                .split(' ')
                .map((n) => n[0])
                .join('')}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-[#1C1917]">
                  {lang === 'ne' ? companion.nameNe : companion.name}
                </h1>
                <BadgeCheck className="h-4 w-4 text-[#0F766E]" />
              </div>
              <p className="text-xs text-stone-500">
                {companion.city} • {companion.rating}★ ({companion.completedVisits} visits)
              </p>
            </div>
          </div>

          <select
            aria-label="Active Companion Profile"
            value={companion.id}
            onChange={(e) => onSelectCompanion(e.target.value)}
            className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-xs font-bold text-[#1C1917]"
          >
            {companions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.city.split(' ')[0]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {subTab === 'tasks' ? (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">
            {t(lang, 'todaysQueue')} ({myTasks.length})
          </h2>

          {myTasks.length === 0 ? (
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-8 text-center text-sm text-stone-500">
              No visits assigned to {companion.name} yet.
            </div>
          ) : (
            myTasks.map((task) => {
              const parent = parents.find((p) => p.id === task.parentId);
              return (
                <div
                  key={task.id}
                  className="rounded-3xl border border-[#E7E5E4] bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={task.status} lang={lang} />
                    <span className="text-xs font-semibold text-stone-500">
                      {formatDualDate(task.scheduledDateIso, lang)} • {task.timeSlot}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#1C1917]">
                      {lang === 'ne' ? task.serviceTitleNe : task.serviceTitle}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                      <div>
                        <p className="font-bold text-[#1C1917]">
                          {parent?.name} (Age {parent?.age})
                        </p>
                        <p className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#0F766E]" />
                          {parent?.city}, {parent?.tole}
                        </p>
                        <p className="text-[11px] text-stone-500">Landmark: {parent?.landmark}</p>
                      </div>
                      {parent && (
                        <a
                          href={`tel:${parent.emergencyContactPhone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E]/10 px-3 py-2 text-xs font-bold text-[#0F766E]"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          {parent.emergencyContactPhone}
                        </a>
                      )}
                    </div>
                  </div>

                  {task.specialInstructions && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                      <span className="font-bold">Family Note: </span>
                      {task.specialInstructions}
                    </div>
                  )}

                  {/* Guided Checklist */}
                  <div className="space-y-2 rounded-2xl bg-[#FAF9F6] p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                      Guided Execution Checklist
                    </p>
                    {task.checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={task.status === 'completed'}
                        onClick={() => onToggleChecklist(task.id, item.id)}
                        className="flex w-full items-start gap-2.5 text-left text-xs"
                      >
                        {item.done ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" />
                        )}
                        <span className={item.done ? 'line-through text-stone-400' : 'text-[#1C1917]'}>
                          {item.text}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Step Action Buttons */}
                  {task.status !== 'completed' && (
                    <div className="flex flex-wrap gap-2">
                      {(task.status === 'booked' || task.status === 'assigned') && (
                        <button
                          type="button"
                          onClick={() => {
                            onAdvanceStatus(
                              task.id,
                              'arrived',
                              `Arrived at ${parent?.tole || "parent's home"}`
                            );
                            onNotify('Checked in at parent home!');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#115E59]"
                        >
                          <Navigation className="h-3.5 w-3.5" />
                          {t(lang, 'checkIn')}
                        </button>
                      )}
                      {task.status === 'arrived' && (
                        <button
                          type="button"
                          onClick={() => {
                            onAdvanceStatus(task.id, 'in_progress', 'Started service checklist');
                            onNotify('Task is now In Progress!');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#B45309]"
                        >
                          {t(lang, 'beginTask')}
                        </button>
                      )}
                    </div>
                  )}

                  {/* Proof-of-Care Upload Form */}
                  {task.status !== 'completed' && (
                    <div className="space-y-3 rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] p-4">
                      <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                        <Camera className="h-4 w-4" /> Proof-of-Care Upload ({task.proofPhotos.length}{' '}
                        photos)
                      </h4>

                      <input
                        type="text"
                        value={photoCaption[task.id] || ''}
                        onChange={(e) =>
                          setPhotoCaption((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder="Photo caption (e.g., Pharmacy bill & vitals slip)"
                        className="w-full rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs"
                      />

                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs font-bold text-[#1C1917] hover:border-[#0F766E]">
                          <Upload className="h-3.5 w-3.5 text-[#0F766E]" />
                          {t(lang, 'uploadPhoto')}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleFileUpload(task.id, e.target.files?.[0])}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleAttachMockPhoto(task.id, task.category)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F766E]/30 bg-[#0F766E]/10 px-3 py-2 text-xs font-bold text-[#0F766E]"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          {t(lang, 'addMockPhoto')}
                        </button>
                      </div>

                      {/* Log NPR Expense */}
                      <div className="border-t border-[#E7E5E4] pt-3 space-y-2">
                        <span className="flex items-center gap-1 text-xs font-bold text-stone-600">
                          <Receipt className="h-3.5 w-3.5 text-[#D97706]" />
                          {t(lang, 'logExpense')} ({task.expenses.length} logged)
                        </span>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={expenseDesc[task.id] || ''}
                            onChange={(e) =>
                              setExpenseDesc((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            placeholder="Item (e.g., Pharmacy bill)"
                            className="flex-1 rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs"
                          />
                          <input
                            type="number"
                            min={1}
                            value={expenseAmt[task.id] || ''}
                            onChange={(e) =>
                              setExpenseAmt((prev) => ({ ...prev, [task.id]: e.target.value }))
                            }
                            placeholder="NPR"
                            className="w-24 rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleLogExpense(task.id)}
                            className="rounded-xl bg-[#1C1917] px-3 py-2 text-xs font-bold text-white"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Summary Note + Complete */}
                      <div className="border-t border-[#E7E5E4] pt-3 space-y-2">
                        <textarea
                          rows={2}
                          value={summaryDraft[task.id] ?? task.summaryNote ?? ''}
                          onChange={(e) =>
                            setSummaryDraft((prev) => ({ ...prev, [task.id]: e.target.value }))
                          }
                          placeholder="Write a warm summary note for the family abroad..."
                          className="w-full rounded-xl border border-[#E7E5E4] bg-white p-2.5 text-xs"
                        />
                        <button
                          type="button"
                          data-testid={`complete-task-${task.id}`}
                          onClick={() => handleCompleteSubmit(task)}
                          className="w-full rounded-xl bg-[#D97706] py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#B45309]"
                        >
                          {t(lang, 'submitProof')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* Companion Earnings & Payout Wallet */
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#1C1917]">{t(lang, 'payoutWallet')}</h2>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-4">
              <p className="text-xs font-semibold text-stone-500">Pending Payout</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0F766E]">
                {formatNpr(companion.pendingPayoutNpr)}
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                Via {companion.payoutMethod} ({companion.payoutHandle})
              </p>
            </div>
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-4">
              <p className="text-xs font-semibold text-stone-500">Total Paid Out</p>
              <p className="mt-1 text-2xl font-extrabold text-[#1C1917]">
                {formatNpr(companion.paidOutNpr)}
              </p>
              <p className="mt-1 text-[11px] text-emerald-700">✓ Zero-delay weekly settlement</p>
            </div>
            <div className="rounded-3xl border border-[#E7E5E4] bg-white p-4">
              <p className="text-xs font-semibold text-stone-500">Family Rating</p>
              <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-[#D97706]">
                {companion.rating} <Star className="h-5 w-5 fill-[#D97706]" />
              </p>
              <p className="mt-1 text-[11px] text-stone-500">
                {companion.completedVisits} verified visits
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#0F766E]/25 bg-[#0F766E]/5 p-4">
            <div className="flex items-center gap-2.5 text-xs">
              <Wallet className="h-5 w-5 text-[#0F766E]" />
              <div>
                <p className="font-bold text-[#1C1917]">Instant {companion.payoutMethod} Settlement</p>
                <p className="text-stone-600">Withdraw pending NPR earnings directly to your wallet</p>
              </div>
            </div>
            <button
              type="button"
              disabled={companion.pendingPayoutNpr <= 0}
              onClick={() => onRequestPayout(companion.id)}
              className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
            >
              Withdraw
            </button>
          </div>

          <div className="rounded-3xl border border-[#E7E5E4] bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#1C1917]">Payout History</h3>
            {myPayouts.length === 0 ? (
              <p className="text-xs text-stone-500">No payouts recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {myPayouts.map((pay) => (
                  <div
                    key={pay.id}
                    className="flex items-center justify-between rounded-2xl bg-[#FAF9F6] p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#1C1917]">
                        {pay.method} • {pay.reference}
                      </p>
                      <p className="text-[11px] text-stone-500">{formatDualDate(pay.dateIso, lang)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#0F766E]">{formatNpr(pay.amountNpr)}</p>
                      <span className="text-[10px] font-bold uppercase text-emerald-700">
                        {pay.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
