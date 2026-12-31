// Legacy item.amount mixes net/gross conventions. Match the original invoice's price × qty display.
function decimal(value: unknown): [bigint, bigint] {
    const match = /^(-?)(\d+)(?:\.(\d+))?$/.exec(String(value ?? 0));
    if (!match) throw new Error('Invalid invoice decimal');
    const fraction = match[3] || '';
    return [BigInt((match[1] || '') + match[2] + fraction), 10n ** BigInt(fraction.length)];
}
function rounded(n: bigint, d: bigint): bigint {
    return n < 0n ? -rounded(-n, d) : (n * 2n + d) / (d * 2n);
}
function cents(value: unknown): bigint {
    const [n, d] = decimal(value);
    return rounded(n * 100n, d);
}
function amount(value: bigint): string {
    const sign = value < 0n ? '-' : '';
    const digits = (value < 0n ? -value : value).toString().padStart(3, '0');
    return `${sign}${digits.slice(0, -2)}.${digits.slice(-2)}`;
}
export function invoicePresentation(invoice: any, items: any[]) {
    const lines = items.map(item => {
        const [price, priceScale] = decimal(item.data.price);
        const [qty, qtyScale] = decimal(item.data.qty);
        return { ...item, netCents: rounded(price * qty * 100n, priceScale * qtyScale) };
    });
    const subtotal = cents(invoice.sub_total);
    const lineDifference = subtotal - lines.reduce((sum, line) => sum + line.netCents, 0n);
    const totalDifference = cents(invoice.amount) - (subtotal + cents(invoice.tax_amount) + cents(invoice.shipping_amount) + cents(invoice.payment_fee) - cents(invoice.discount_amount));
    return {
        lines: lines.map(({ netCents, ...item }) => ({ ...item, net: amount(netCents) })),
        lineDifference: amount(lineDifference), totalDifference: amount(totalDifference),
        needsReview: lineDifference !== 0n || totalDifference !== 0n,
    };
}
