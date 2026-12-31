export type HeritageCardProduct = {
    id: number; name: string; price: number | string; sale_price?: number | string | null;
    cover_image?: string; image?: string; images?: string; stock?: number;
    variants?: unknown; variant_options?: unknown;
    custom_fields?: Record<string, unknown> | Array<{ name?: string; value?: unknown }>;
    category?: { id: number; name: string };
};

export function getProductCardData(product: HeritageCardProduct) {
    const image = product.cover_image || product.image || '';
    const secondary = product.images?.split(',').map(path => path.trim()).find(path => path && path !== image) || '';
    const fields = Array.isArray(product.custom_fields) ? product.custom_fields
        : Object.entries(product.custom_fields || {}).map(([name, value]) => ({ name, value }));
    const fieldText = (name: string) => {
        const value = fields.find(field => typeof field.name === 'string' && field.name.trim().toLowerCase() === name)?.value;
        return typeof value === 'string' ? value.trim() : '';
    };
    const price = Number(product.price);
    const candidate = Number(product.sale_price);
    const sale = candidate > 0 && candidate < price ? candidate : null;
    const hasOptions = [product.variants, product.variant_options].some(value =>
        value != null && typeof value === 'object' && Object.keys(value).length > 0);
    return {
        image, secondary, price, sale,
        ribbon: fieldText('card label') || product.category?.name || '',
        badge: fieldText('card badge'),
        discount: sale === null ? 0 : Math.round((1 - sale / price) * 100),
        hasOptions, canAdd: Number(product.stock) > 0 && !hasOptions,
    };
}