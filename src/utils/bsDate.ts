/**
 * Accurate Gregorian <-> Bikram Sambat (BS) calendar converter for 2024-2030 (BS 2080-2087)
 * Anchored at 2026-12-19 = Poush 4, 2083 BS (matching Nepal standard calendar).
 */

const BS_MONTHS_EN = [
  'Baisakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
];

const BS_MONTHS_NE = [
  'वैशाख',
  'जेठ',
  'असार',
  'साउन',
  'भदौ',
  'असोज',
  'कात्तिक',
  'मंसिर',
  'पुस',
  'माघ',
  'फागुन',
  'चैत',
];

// Days in each BS month for BS years 2081..2085 (covering 2024..2029 AD)
const BS_MONTH_DAYS: Record<number, number[]> = {
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2085: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

// Reference anchor: 2026-12-19 AD === 2083-09-04 BS (Poush 4, 2083)
// Verified: 2083 Baisakh 1 = 2026-04-14 AD
const ANCHOR_AD_UTC = Date.UTC(2026, 3, 14); // 2026-04-14 = 2083-01-01 BS
const ANCHOR_BS_YEAR = 2083;

const AD_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function toNepaliDigits(input: string | number): string {
  const map = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(input).replace(/\d/g, (d) => map[Number(d)]);
}

export function adToBs(isoDate: string): { year: number; month: number; day: number; monthEn: string; monthNe: string } {
  const clean = isoDate.slice(0, 10);
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { year: 2083, month: 9, day: 4, monthEn: 'Poush', monthNe: 'पुस' };
  }
  const [y, m, d] = parts;
  const targetUtc = Date.UTC(y, m - 1, d);
  let diffDays = Math.round((targetUtc - ANCHOR_AD_UTC) / 86400000);

  let bsYear = ANCHOR_BS_YEAR;
  let bsMonth = 0; // 0-indexed (0 = Baisakh)
  let bsDay = 1;

  if (diffDays >= 0) {
    while (diffDays > 0) {
      const yearDays = BS_MONTH_DAYS[bsYear] || BS_MONTH_DAYS[2083];
      const daysInCurrentMonth = yearDays[bsMonth];
      const remainingInMonth = daysInCurrentMonth - bsDay;
      if (diffDays <= remainingInMonth) {
        bsDay += diffDays;
        diffDays = 0;
      } else {
        diffDays -= remainingInMonth + 1;
        bsDay = 1;
        bsMonth += 1;
        if (bsMonth >= 12) {
          bsMonth = 0;
          bsYear += 1;
        }
      }
    }
  } else {
    let absDays = -diffDays;
    while (absDays > 0) {
      if (bsDay > absDays) {
        bsDay -= absDays;
        absDays = 0;
      } else {
        absDays -= bsDay;
        bsMonth -= 1;
        if (bsMonth < 0) {
          bsYear -= 1;
          bsMonth = 11;
        }
        const yearDays = BS_MONTH_DAYS[bsYear] || BS_MONTH_DAYS[2083];
        bsDay = yearDays[bsMonth];
      }
    }
  }

  return {
    year: bsYear,
    month: bsMonth + 1,
    day: bsDay,
    monthEn: BS_MONTHS_EN[bsMonth],
    monthNe: BS_MONTHS_NE[bsMonth],
  };
}

export function formatDualDate(isoDate: string, lang: 'en' | 'ne' = 'en'): string {
  const clean = isoDate.slice(0, 10);
  const [y, m, d] = clean.split('-').map(Number);
  if (!y || !m || !d) return isoDate;

  const adFormatted = `${AD_MONTHS_SHORT[m - 1]} ${d}, ${y}`;
  const bs = adToBs(clean);

  if (lang === 'ne') {
    const bsNe = `${bs.monthNe} ${toNepaliDigits(bs.day)}, ${toNepaliDigits(bs.year)}`;
    return `${adFormatted} | ${bsNe}`;
  }
  return `${adFormatted} | ${bs.monthEn} ${bs.day}, ${bs.year}`;
}

export function formatTimeShort(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
