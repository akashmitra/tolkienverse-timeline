/**
 * Tolkien's late Annals of Aman / Morgoth's Ring canonical conversion:
 * 1 Valian Year (V.Y.) = 9.582 Years of the Sun (144 Valian hours / 12 solar hours * ...).
 * Earlier Silmarillion drafts used ~10 Sun Years per V.Y.
 */
export const SUN_YEARS_PER_VALIAN_YEAR = 9.582;

export function valianToSunYears(valianYears: number): number {
  if (!Number.isFinite(valianYears) || valianYears < 0) return 0;
  return Math.round(valianYears * SUN_YEARS_PER_VALIAN_YEAR);
}

export function sunToValianYears(sunYears: number): number {
  if (!Number.isFinite(sunYears) || sunYears < 0) return 0;
  return Number((sunYears / SUN_YEARS_PER_VALIAN_YEAR).toFixed(1));
}

export function parseNumericValianYear(displayDate: string): number | null {
  const match = displayDate.match(/V\.Y\.\s*~?(\d+)/i);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : null;
}
