import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';
import ElectronicsProductCard from './ElectronicsProductCard';

interface Product {
    id: number;
    name: string;
    price: number;
    sale_price?: number | null;
    cover_image: string;
    slug: string;
    stock: number;
    is_active: boolean;
    variants?: unknown;
    average_rating?: number;
    total_reviews?: number;
    reviews_count?: number;
    rating?: number;
    category?: { id: number; name: string };
}

interface CurrencySettings {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface Currency {
    code: string;
    symbol: string;
}

interface ElectronicsTrendingProductsSectionProps {
    products: Product[];
    content?: {
        title?: string;
        description?: string;
        view_all_text?: string;
    };
    storeSettings?: CurrencySettings;
    currencies?: Currency[];
    stats?: unknown;
    designProcess?: unknown;
}

export default function ElectronicsTrendingProductsSection({
    products,
    content,
    storeSettings = {},
    currencies = [],
}: ElectronicsTrendingProductsSectionProps) {
    const { props } = usePage();
    const store = (props as any).store;
    const storeContent = (props as any).storeContent;

    // Theme Colors
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    
    if (!products || products.length === 0) return null;

    return (
        <section 
            className="bg-white py-16"
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="mb-10 max-w-3xl">
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{content?.title || 'Trending Gadgets'}</h2>
                    <p className="mt-2 text-base leading-relaxed text-slate-600">
                        {content?.description || 'The hottest electronics and gadgets that tech enthusiasts are talking about right now.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {products.slice(0, 8).map((product) => (
                        <ElectronicsProductCard key={product.id} product={product} storeSettings={storeSettings} currencies={currencies} />
                    ))}
                </div>
                <div className="mt-10 text-center">
                    <a
                        href={generateStoreUrl('store.products', store)}
                        className="inline-flex items-center gap-2 rounded bg-[var(--primary)] px-8 py-3.5 font-semibold text-white shadow-lg transition-all duration-200 hover:opacity-90 hover:shadow-xl"
                    >
                        {content?.view_all_text || 'View All Products'}
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
