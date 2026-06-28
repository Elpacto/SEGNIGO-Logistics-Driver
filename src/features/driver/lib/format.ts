/** Format NGN amounts with tabular nums for driver UI. */
export function formatNaira(amount: number, currency = 'NGN'): string {
  if (currency === 'GHS') {
    return `GH₵${amount.toLocaleString('en-GH')}`;
  }
  if (currency === 'KES') {
    return `KSh${amount.toLocaleString('en-KE')}`;
  }
  return `₦${amount.toLocaleString('en-NG')}`;
}

export function parseCodAmount(value: string | number | null | undefined): number {
  if (value == null || value === '') return 0;
  const n = typeof value === 'number' ? value : Number.parseFloat(value);
  return Number.isFinite(n) ? n : 0;
}
