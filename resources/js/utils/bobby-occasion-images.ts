// Artwork for Bobby Suthar's homepage, independent of product covers.
export const occasionDefaults = {
    wedding_image: '/images/bobby-occasions-v1/wedding.webp',
    reception_image: '',
    festive_image: '/images/bobby-occasions-v1/festive.webp',
    navrang_image: '/images/bobby-occasions-v1/navrang.webp',
};

export type OccasionKey = keyof typeof occasionDefaults;

export function occasionImages(value: unknown): typeof occasionDefaults {
    const saved = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
    const result = { ...occasionDefaults };
    for (const key of Object.keys(result) as OccasionKey[]) {
        const url = saved[key];
        if (typeof url === 'string' && url.trim()) result[key] = url.trim();
    }
    return result;
}
