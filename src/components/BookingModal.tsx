import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  User,
  Sparkles,
} from 'lucide-react';
import { Currency, Language, ParentProfile, ServiceItem } from '../types';
import { SERVICES_CATALOG, TIME_SLOTS } from '../data/seedData';
import { formatDualDate } from '../utils/bsDate';
import { formatCurrency, formatNpr, convertFromUsd } from '../utils/currency';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  parents: ParentProfile[];
  initialServiceId?: string;
  initialParentId?: string;
  currency: Currency;
  lang: Language;
  onConfirmBooking: (payload: {
    parentId: string;
    service: ServiceItem;
    scheduledDateIso: string;
    timeSlot: string;
    specialInstructions: string;
    paymentMethod: string;
  }) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  parents,
  initialServiceId,
  initialParentId,
  currency,
  lang,
  onConfirmBooking,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialServiceId ? 1 : 1);
  const [parentId, setParentId] = useState<string>(initialParentId || parents[0]?.id || '');
  const [serviceId, setServiceId] = useState<string>(initialServiceId || SERVICES_CATALOG[0].id);
  const [scheduledDateIso, setScheduledDateIso] = useState<string>('2026-12-20');
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'Visa •••• 4821' | 'Mastercard •••• 9014' | 'Apple Pay'>(
    'Visa •••• 4821'
  );
  const [error, setError] = useState<string>('');

  React.useEffect(() => {
    if (isOpen) {
      if (initialServiceId) setServiceId(initialServiceId);
      if (initialParentId) setParentId(initialParentId);
      else if (!parentId && parents[0]) setParentId(parents[0].id);
      setStep(1);
      setError('');
    }
  }, [isOpen, initialServiceId, initialParentId, parents]);

  if (!isOpen) return null;

  const selectedService = SERVICES_CATALOG.find((s) => s.id === serviceId) || SERVICES_CATALOG[0];
  const selectedParent = parents.find((p) => p.id === parentId) || parents[0];
  const serviceFeeUsd = selectedService.basePriceUsd;
  const platformSafetyUsd = 2;
  const totalUsd = serviceFeeUsd + platformSafetyUsd;
  const totalNpr = convertFromUsd(totalUsd, 'NPR');

  const handleNext = () => {
    setError('');
    if (step === 1 && !parentId) {
      setError('Please select a parent profile.');
      return;
    }
    if (step === 3 && !scheduledDateIso) {
      setError('Please choose a preferred date.');
      return;
    }
    if (step < 4) setStep((step + 1) as 1 | 2 | 3 | 4);
  };

  const handleComplete = () => {
    if (!selectedParent) {
      setError('Please add or select a parent profile.');
      return;
    }
    onConfirmBooking({
      parentId: selectedParent.id,
      service: selectedService,
      scheduledDateIso,
      timeSlot,
      specialInstructions:
        specialInstructions.trim() ||
        `Standard ${selectedService.title} checklist for ${selectedParent.name}.`,
      paymentMethod,
    });
    setSpecialInstructions('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Book GharSathi Service"
        className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#FAF9F6] shadow-2xl sm:rounded-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E7E5E4] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              Step {step} of 4
            </p>
            <h2 className="text-lg font-bold text-[#1C1917]">
              {step === 1 && (lang === 'ne' ? 'अभिभावक छान्नुहोस्' : 'Select Parent Profile')}
              {step === 2 && (lang === 'ne' ? 'सेवा छान्नुहोस्' : 'Choose Care Service')}
              {step === 3 && (lang === 'ne' ? 'मिति र निर्देशन' : 'Schedule & Instructions')}
              {step === 4 && (lang === 'ne' ? 'मूल्य र भुक्तानी' : 'Review & International Pay')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking modal"
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="grid grid-cols-4 gap-1 bg-white px-5 pb-3">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-colors ${
                s <= step ? 'bg-[#0F766E]' : 'bg-stone-200'
              }`}
            />
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              {parents.map((p) => {
                const selected = p.id === parentId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setParentId(p.id)}
                    className={`flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition ${
                      selected
                        ? 'border-[#0F766E] bg-[#0F766E]/5 ring-2 ring-[#0F766E]/20'
                        : 'border-[#E7E5E4] bg-white hover:border-stone-300'
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-sm font-bold text-white">
                      {p.avatarInitials}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-[#1C1917]">
                          {lang === 'ne' ? p.nameNe : p.name}
                        </h3>
                        <span className="text-xs font-semibold text-stone-500">Age {p.age}</span>
                      </div>
                      <p className="text-xs text-stone-600">
                        {p.city} • {p.tole}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#0F766E]">{p.primaryHospital}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-2.5">
              {SERVICES_CATALOG.map((srv) => {
                const selected = srv.id === serviceId;
                return (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => setServiceId(srv.id)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#0F766E] bg-[#0F766E]/5 ring-2 ring-[#0F766E]/20'
                        : 'border-[#E7E5E4] bg-white hover:border-stone-300'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#1C1917]">
                          {lang === 'ne' ? srv.titleNe : srv.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-stone-600 line-clamp-2">
                        {lang === 'ne' ? srv.descriptionNe : srv.description}
                      </p>
                      <span className="mt-1.5 inline-block text-[11px] font-semibold text-stone-500">
                        ⏱ {lang === 'ne' ? srv.durationLabelNe : srv.durationLabel}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block text-sm font-bold text-[#0F766E]">
                        {formatCurrency(srv.basePriceUsd, currency)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-4 space-y-3">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-600">
                    <Calendar className="h-3.5 w-3.5 text-[#0F766E]" /> Preferred Date (Nepal Time)
                  </span>
                  <input
                    type="date"
                    value={scheduledDateIso}
                    min="2026-12-19"
                    onChange={(e) => setScheduledDateIso(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm font-semibold text-[#1C1917] focus:border-[#0F766E] focus:outline-none"
                  />
                  {scheduledDateIso && (
                    <p className="mt-1.5 text-xs font-semibold text-[#0F766E]">
                      Dual Date: {formatDualDate(scheduledDateIso, lang)}
                    </p>
                  )}
                </label>

                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-600">
                    <Clock className="h-3.5 w-3.5 text-[#0F766E]" /> Time Slot (NST)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTimeSlot(slot)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                          timeSlot === slot
                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                            : 'border-[#E7E5E4] bg-[#FAF9F6] text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-4">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-600">
                    <Sparkles className="h-3.5 w-3.5 text-[#D97706]" /> Special Instructions for Companion
                  </span>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    placeholder="e.g., Ask Dr. Sharma about blood pressure dosage, carry extra water bottle..."
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] p-3 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#0F766E] focus:outline-none"
                  />
                </label>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              {/* Summary Card */}
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-4 space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
                  <User className="h-3.5 w-3.5 text-[#0F766E]" />
                  <span>
                    {selectedParent?.name} • {selectedParent?.city}
                  </span>
                </div>
                <h3 className="font-bold text-[#1C1917]">
                  {lang === 'ne' ? selectedService.titleNe : selectedService.title}
                </h3>
                <p className="text-xs font-medium text-[#0F766E]">
                  {formatDualDate(scheduledDateIso, lang)} • {timeSlot}
                </p>

                <div className="border-t border-[#E7E5E4] pt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <span>Companion Service Fee</span>
                    <span>{formatCurrency(serviceFeeUsd, currency)}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Proof-of-Care &amp; Trust Guarantee</span>
                    <span>{formatCurrency(platformSafetyUsd, currency)}</span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[#E7E5E4] pt-2 text-base font-bold text-[#1C1917]">
                    <span>Total Due</span>
                    <div className="text-right">
                      <span className="text-[#0F766E]">{formatCurrency(totalUsd, currency)}</span>
                      <span className="block text-[11px] font-medium text-stone-500">
                        ≈ {formatNpr(totalNpr)} local value
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Selector */}
              <div className="rounded-2xl border border-[#E7E5E4] bg-white p-4 space-y-2.5">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-600">
                  <CreditCard className="h-3.5 w-3.5 text-[#0F766E]" /> International Payment Method
                </span>
                {(['Visa •••• 4821', 'Mastercard •••• 9014', 'Apple Pay'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                      paymentMethod === method
                        ? 'border-[#0F766E] bg-[#0F766E]/5 text-[#0F766E]'
                        : 'border-[#E7E5E4] bg-[#FAF9F6] text-stone-700'
                    }`}
                  >
                    <span>{method}</span>
                    {paymentMethod === method && <CheckCircle2 className="h-4 w-4 text-[#0F766E]" />}
                  </button>
                ))}
                <p className="flex items-center gap-1.5 pt-1 text-[11px] text-stone-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0F766E]" />
                  256-bit encrypted checkout. Local pharmacy/hospital bills settled transparently.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-3 border-t border-[#E7E5E4] bg-white px-5 py-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4)}
              className="inline-flex items-center gap-1 rounded-xl border border-[#E7E5E4] px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#E7E5E4] px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50"
            >
              Cancel
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#115E59]"
            >
              Continue <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              data-testid="confirm-booking-btn"
              onClick={handleComplete}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#B45309]"
            >
              <CheckCircle2 className="h-4 w-4" /> Pay &amp; Book Care
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
