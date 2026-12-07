/**
 * Formats an integer amount in paise as Indian Rupees (INR).
 * Example: 45000 -> "₹450" or "₹450.00" when fractional paise exist.
 */
export function formatInrFromPaise(paise: number): string {
  if (!Number.isFinite(paise)) {
    throw new RangeError('Amount in paise must be a finite number.');
  }

  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees);
}
