export type B2BItem = { product_id: number; name: string; quantity: number; selected_options: Record<string, string> };
export const basketKey = (storeId: number) => `stoflio:b2b-order:${storeId}`;
export function readBasket(storeId: number): B2BItem[] {
    try {
        const data = JSON.parse(localStorage.getItem(basketKey(storeId)) || '[]');
        return Array.isArray(data)
            ? data
                  .filter(
                      (i) =>
                          Number.isInteger(i.product_id) &&
                          Number.isInteger(i.quantity) &&
                          i.quantity > 0 &&
                          i.selected_options &&
                          typeof i.name === 'string',
                  )
                  .slice(0, 50)
            : [];
    } catch {
        return [];
    }
}
export function saveBasket(storeId: number, items: B2BItem[]) {
    localStorage.setItem(basketKey(storeId), JSON.stringify(items));
}
export function addBasket(storeId: number, item: B2BItem) {
    const items = readBasket(storeId);
    const key = (x: B2BItem) => JSON.stringify(Object.entries(x.selected_options).sort(([a], [b]) => a.localeCompare(b)));
    const existing = items.find((x) => x.product_id === item.product_id && key(x) === key(item));
    if (existing) {
        if (existing.quantity + item.quantity > 1000) throw Error('Maximum quantity is 1,000.');
        existing.quantity += item.quantity;
    } else {
        if (items.length >= 50) throw Error('An order can contain up to 50 selections.');
        items.push(item);
    }
    saveBasket(storeId, items);
}
