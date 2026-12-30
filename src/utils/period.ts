import { MONTHS } from '../types/tide';

export const AVAILABLE_YEARS = [2026, 2027] as const;

/** Chave ano-mês, por exemplo "2027-01". */
export type PeriodKey = `${number}-${string}`;

export interface Period {
  key: PeriodKey;
  label: string;
}

export function toPeriodKey(year: number, month: number): PeriodKey {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export const PERIODS: Period[] = AVAILABLE_YEARS.flatMap((year) =>
  MONTHS.map((month) => ({
    key: toPeriodKey(year, month.number),
    label: `${month.label} ${year}`,
  }))
);

export function isAvailableYear(year: number): boolean {
  return AVAILABLE_YEARS.some((available) => available === year);
}

/** Período do mês atual; fora dos anos disponíveis, o mais próximo com dados. */
export function getCurrentPeriodKey(): PeriodKey {
  const now = new Date();
  const year = now.getFullYear();

  if (isAvailableYear(year)) return toPeriodKey(year, now.getMonth() + 1);
  return year < AVAILABLE_YEARS[0] ? PERIODS[0].key : PERIODS[PERIODS.length - 1].key;
}
