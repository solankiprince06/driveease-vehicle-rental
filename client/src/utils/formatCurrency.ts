/**
 * Reusable helper that formats money in Indian style (₹)
 * Example: 1200 -> "₹1,200" and 125000 -> "₹1,25,000"
 */
const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

export const formatCurrency = (amount: number | string | undefined | null): string => {
  if (amount === undefined || amount === null || amount === '') {
    return '₹0';
  }
  const numericAmount = typeof amount === 'string' ? Number(amount) : amount;
  if (isNaN(numericAmount)) {
    return '₹0';
  }
  // Format as integer without decimal fraction
  return inrFormatter.format(Math.round(numericAmount));
};
