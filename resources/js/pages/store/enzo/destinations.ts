type Category = { id: number; slug?: string; href?: string };

/** Category assignments use the active store's records, never preview IDs. */
export function collectionDestination(item: { category_slug?: string; destination_link?: string }, categories: Category[], catalog: string, hasSale: boolean): string {
    const destination = item.destination_link?.trim();
    if (destination) {
        if (destination === '#enzo-sale' && !hasSale) return catalog;
        return /^(\/(?!\/)|#|https?:\/\/)/i.test(destination) ? destination : catalog;
    }
    if (item.category_slug) {
        const category = categories.find(category => category.slug === item.category_slug);
        return category?.href || (category ? `${catalog}?category=${category.id}` : catalog);
    }
    return catalog;
}
