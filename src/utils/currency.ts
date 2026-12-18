import { Currency } from '../types';

// Realistic mid-market exchange rates relative to 1 USD
export const EXCHANGE_RATES: Record<Currency, number> = {
  USD: 1,
  AUD: 1.54,
  EUR: 0.92,
  NPR: 135.5,
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  AUD: 'A$',
  EUR: '€',
  NPR: 'रु ',
};

export function convertFromUsd(amountUsd: number, currency: Currency): number {
  const raw = amountUsd * EXCHANGE_RATES[currency];
  if (currency === 'NPR') {
    return Math.round(raw / 10) * 10;
  }
  return Math.round(raw * 100) / 100;
}

export function convertNprToCurrency(amountNpr: number, currency: Currency): number {
  const usd = amountNpr / EXCHANGE_RATES.NPR;
  return convertFromUsd(usd, currency);
}

export function formatCurrency(amountUsd: number, currency: Currency): string {
  const val = convertFromUsd(amountUsd, currency);
  if (currency === 'NPR') {
    return `NPR ${val.toLocaleString('en-US')}`;
  }
  const formatted = Number.isInteger(val) ? val.toString() : val.toFixed(2);
  return `${CURRENCY_SYMBOLS[currency]}${formatted} ${currency}`;
}

export function formatNpr(amountNpr: number): string {
  return `NPR ${Math.round(amountNpr).toLocaleString('en-US')}`;
}
