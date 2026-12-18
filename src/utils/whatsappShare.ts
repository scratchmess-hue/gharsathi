import { CareTask, Companion, Currency, ParentProfile } from '../types';
import { formatDualDate, formatTimeShort } from './bsDate';
import { formatCurrency, formatNpr } from './currency';

export function buildWhatsAppSummary(
  task: CareTask,
  parent: ParentProfile | undefined,
  companion: Companion | undefined,
  currency: Currency
): string {
  const totalExpensesNpr = task.expenses.reduce((sum, e) => sum + e.amountNpr, 0);
  const statusLabel = task.status.replace('_', ' ').toUpperCase();
  const lines = [
    `🙏 *GharSathi Proof-of-Care Update*`,
    `━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Parent:* ${parent?.name ?? 'Parent'} (${parent?.city ?? 'Nepal'})`,
    `🩺 *Service:* ${task.serviceTitle}`,
    `📅 *Date:* ${formatDualDate(task.scheduledDateIso, 'en')} (${task.timeSlot})`,
    `✅ *Status:* ${statusLabel}`,
    companion
      ? `🤝 *Verified Companion:* ${companion.name} (${companion.rating}★ • ${companion.completedVisits} visits)`
      : `⏳ *Companion:* Pending assignment`,
  ];

  if (task.summaryNote) {
    lines.push('', `📝 *Family Note:*`, `"${task.summaryNote}"`);
  }

  if (task.milestones.length > 0) {
    const latest = task.milestones[task.milestones.length - 1];
    lines.push('', `🕒 *Latest Milestone:* ${latest.note} (${formatTimeShort(latest.timestampIso)})`);
  }

  lines.push(
    '',
    `💳 *Service Fee:* ${formatCurrency(task.priceUsd, currency)}`,
    `🧾 *Local Expenses:* ${formatNpr(totalExpensesNpr)} (${task.expenses.length} item${task.expenses.length === 1 ? '' : 's'})`,
    `📸 *Photo Proofs:* ${task.proofPhotos.length} verified`,
    '',
    `— Sent via GharSathi Nepal Family Care`
  );

  return lines.join('\n');
}
