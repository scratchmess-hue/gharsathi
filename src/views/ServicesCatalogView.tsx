import React, { useState } from 'react';
import { Check, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { Currency, Language, ServiceCategory, SubscriptionTierId } from '../types';
import { SERVICES_CATALOG, SUBSCRIPTION_PLANS } from '../data/seedData';
import { formatCurrency } from '../utils/currency';
import { t } from '../utils/i18n';

interface ServicesCatalogViewProps {
  currency: Currency;
  lang: Language;
  activePlanId: SubscriptionTierId;
  initialCategory?: ServiceCategory | 'all';
  onBookService: (serviceId: string) => void;
  onSelectPlan: (planId: SubscriptionTierId) => void;
}

export const ServicesCatalogView: React.FC<ServicesCatalogViewProps> = ({
  currency,
  lang,
  activePlanId,
  initialCategory = 'all',
  onBookService,
  onSelectPlan,
}) => {
  const [category, setCategory] = useState<ServiceCategory | 'all'>(initialCategory);

  const filtered =
    category === 'all'
      ? SERVICES_CATALOG
      : SERVICES_CATALOG.filter((s) => s.category === category);

  const categories: { id: ServiceCategory | 'all'; label: string }[] = [
    { id: 'all', label: t(lang, 'catAll') },
    { id: 'healthcare', label: t(lang, 'catHealthcare') },
    { id: 'home', label: t(lang, 'catHome') },
    { id: 'errands', label: t(lang, 'catErrands') },
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Category Filter Chips */}
      <div className="space-y-3">
        <h1 className="text-xl font-bold text-[#1C1917]">{t(lang, 'navServices')}</h1>
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${
                category === cat.id
                  ? 'border-[#0F766E] bg-[#0F766E] text-white'
                  : 'border-[#E7E5E4] bg-white text-stone-600 hover:border-stone-300'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Service Cards */}
        <div className="grid gap-3.5 sm:grid-cols-2">
          {filtered.map((srv) => (
            <div
              key={srv.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E7E5E4] bg-white p-4 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-lg bg-[#FAF9F6] border border-[#E7E5E4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                    {srv.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500">
                    <Clock className="h-3.5 w-3.5" />
                    {lang === 'ne' ? srv.durationLabelNe : srv.durationLabel}
                  </span>
                </div>
                <h2 className="mt-2.5 text-base font-bold text-[#1C1917]">
                  {lang === 'ne' ? srv.titleNe : srv.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">
                  {lang === 'ne' ? srv.descriptionNe : srv.description}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E7E5E4] pt-3">
                <div>
                  <span className="text-base font-bold text-[#0F766E]">
                    {formatCurrency(srv.basePriceUsd, currency)}
                  </span>
                  <span className="block text-[10px] text-stone-400">Transparent flat fee</span>
                </div>
                <button
                  type="button"
                  onClick={() => onBookService(srv.id)}
                  className="rounded-xl bg-[#0F766E] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#115E59]"
                >
                  {t(lang, 'bookNow')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Subscription Plans */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-lg font-bold text-[#1C1917]">{t(lang, 'monthlyPlans')}</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = plan.id === activePlanId;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-3xl border p-5 transition ${
                  plan.popular
                    ? 'border-[#0F766E] bg-white ring-2 ring-[#0F766E]/15 shadow-sm'
                    : 'border-[#E7E5E4] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[#1C1917]">
                      {lang === 'ne' ? plan.nameNe : plan.name}
                    </h3>
                    {plan.popular && (
                      <span className="rounded-full bg-[#D97706]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#B45309]">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-2xl font-extrabold text-[#0F766E]">
                      {formatCurrency(plan.priceUsd, currency)}
                    </span>
                    <span className="text-xs text-stone-500">/mo</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-stone-700">
                    {lang === 'ne' ? plan.visitsPerMonthNe : plan.visitsPerMonth}
                  </p>

                  <ul className="mt-4 space-y-2">
                    {(lang === 'ne' ? plan.featuresNe : plan.features).map((feat) => (
                      <li key={feat} className="flex items-start gap-2 text-xs text-stone-600">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onSelectPlan(plan.id)}
                  className={`mt-5 w-full rounded-xl py-2.5 text-xs font-bold transition ${
                    isCurrent
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-default'
                      : 'bg-[#1C1917] text-white hover:bg-[#0F766E]'
                  }`}
                >
                  {isCurrent ? (
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5" /> {t(lang, 'currentPlan')}
                    </span>
                  ) : (
                    t(lang, 'selectPlan')
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
