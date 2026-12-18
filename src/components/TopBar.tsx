import React from 'react';
import { HeartHandshake, Globe, RotateCcw, UserCheck, ShieldCheck, Users } from 'lucide-react';
import { Currency, Language, UserRole } from '../types';
import { t } from '../utils/i18n';

interface TopBarProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  lang: Language;
  onLangChange: (lang: Language) => void;
  currency: Currency;
  onCurrencyChange: (currency: Currency) => void;
  onResetDemo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  role,
  onRoleChange,
  lang,
  onLangChange,
  currency,
  onCurrencyChange,
  onResetDemo,
}) => {
  const roles: { id: UserRole; label: string; icon: React.ReactNode }[] = [
    { id: 'diaspora', label: t(lang, 'roleDiaspora'), icon: <Users className="h-3.5 w-3.5" /> },
    { id: 'companion', label: t(lang, 'roleCompanion'), icon: <UserCheck className="h-3.5 w-3.5" /> },
    { id: 'admin', label: t(lang, 'roleAdmin'), icon: <ShieldCheck className="h-3.5 w-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7E5E4] bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-3 py-2.5 sm:px-6">
        {/* Top row: Brand + Localization Controls */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F766E] text-white shadow-sm">
              <HeartHandshake className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight text-[#1C1917]">
                  {t(lang, 'brandName')}
                </span>
                <span className="rounded-md bg-[#D97706]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                  Nepal
                </span>
              </div>
              <p className="hidden text-[11px] text-stone-500 sm:block">{t(lang, 'brandTagline')}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => onLangChange(lang === 'en' ? 'ne' : 'en')}
              data-testid="lang-toggle"
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 text-xs font-semibold text-[#1C1917] transition hover:border-[#0F766E]/40 hover:bg-[#0F766E]/5"
              title="Switch Language (English / नेपाली)"
            >
              <Globe className="h-3.5 w-3.5 text-[#0F766E]" />
              <span>{lang === 'en' ? 'नेपाली' : 'EN'}</span>
            </button>

            {/* Currency Selector */}
            <select
              aria-label="Currency"
              data-testid="currency-select"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as Currency)}
              className="h-8 rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] px-2 text-xs font-semibold text-[#1C1917] focus:border-[#0F766E] focus:outline-none"
            >
              <option value="AUD">AUD</option>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="NPR">NPR</option>
            </select>

            {/* Reset Demo */}
            <button
              type="button"
              onClick={onResetDemo}
              title={t(lang, 'resetDemo')}
              aria-label={t(lang, 'resetDemo')}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E5E4] bg-[#FAF9F6] text-stone-500 transition hover:text-[#0F766E]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Compact Demo Role Switcher */}
        <div className="mt-2.5 flex items-center gap-1 rounded-xl bg-[#FAF9F6] p-1 border border-[#E7E5E4]">
          {roles.map((r) => {
            const active = role === r.id;
            return (
              <button
                key={r.id}
                type="button"
                data-testid={`role-${r.id}`}
                onClick={() => onRoleChange(r.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 px-2 text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-stone-600 hover:bg-white hover:text-[#1C1917]'
                }`}
              >
                {r.icon}
                <span className="truncate">{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
