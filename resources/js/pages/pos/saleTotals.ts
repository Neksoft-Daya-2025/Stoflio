export type SaleDiscount = { mode: 'percent' | 'amount'; value: string };
export function saleTotals(items: any[], settings: any, custom: SaleDiscount | null, held?: number) {
  const cents = items.reduce((sum, item) => sum + Math.round(Number(item.price) * 100) * item.quantity, 0);
  const rate = (base: number, percent: number) => Math.floor((base * Math.round(percent * 100) + 5000) / 10000);
  const value = Number(custom?.value || 0);
  const deduction = held != null ? Math.round(Number(held) * 100)
    : custom?.mode === 'amount' ? Math.round(value * 100)
    : rate(cents, custom ? value : Number(settings?.default_discount || 0));
  const invalid = !Number.isSafeInteger(deduction) || deduction < 0 || deduction > cents ||
    (custom?.mode === 'percent' && value > 100);
  const discount = invalid ? 0 : deduction;
  const tax = rate(cents - discount, Number(settings?.tax_rate || 0));
  return { subtotal: cents / 100, discount: discount / 100, tax: tax / 100,
    total: (cents - discount + tax) / 100, invalid };
}
