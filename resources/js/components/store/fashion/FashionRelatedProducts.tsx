import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';
import FashionProductCard from './FashionProductCard';

interface Product {
    id: number;
    name: string;
    price: number;
    sale_price?: number;
    cover_image?: string;
    slug?: string;
    href?: string;
    stock?: number;
    is_active?: boolean;
    category?: { id: number; name: string };
    variants?: Array<{
        name: string;
        values: string[];
    }>;
}

interface ProductCardData extends Product {
    cover_image: string;
    stock: number;
    is_active: boolean;
}

interface StoreSettingsData {
    defaultCurrency?: string;
    decimalFormat?: string;
    decimalSeparator?: string;
    thousandsSeparator?: string;
    currencySymbolPosition?: string;
    currencySymbolSpace?: boolean | string;
    floatNumber?: boolean | string;
}

interface CurrencyData {
    code: string;
    symbol: string;
    name?: string;
}

interface PageData {
    store?: {
        id?: number;
        slug?: string;
        [key: string]: unknown;
    };
}

interface FashionRelatedProductsProps {
    products: Product[];
    title?: string;
    subtitle?: string;
    storeSettings?: StoreSettingsData;
    currencies?: CurrencyData[];
}

export default function FashionRelatedProducts({
    products,
    title = 'You May Also Like',
    subtitle = 'Discover similar styles that complement your taste',
    storeSettings = {},
    currencies = [],
}: FashionRelatedProductsProps) {
    const { props } = usePage<PageData>();
    const store = props.store;

    if (!products || products.length === 0) return null;

    // Theme Colors
    const primaryColor = '#9A3B52';
    const textDark = '#4A2A33';

    const enhancedProducts: ProductCardData[] = products.slice(0, 4).map((product) => ({
        ...product,
        cover_image: product.cover_image || '',
        stock: product.stock ?? 1,
        is_active: product.is_active ?? true,
        href: product.href || generateStoreUrl('store.product', store, { id: product.id }),
    }));

    return (
        <section className="bg-white py-20 lg:py-32">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                {/* Section Header */}
                <div className="mx-auto mb-16 flex max-w-3xl flex-col items-center text-center">
                    <div className="mb-6 h-1 w-16 rounded-full" style={{ backgroundColor: primaryColor }}></div>
                    <h2 className="mb-4 text-3xl font-light tracking-tight md:text-5xl" style={{ color: textDark }}>
                        {title}
                    </h2>
                    <p className="mx-auto max-w-xl text-base font-light text-gray-500 md:text-lg">{subtitle}</p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                    {enhancedProducts.map((product) => (
                        <FashionProductCard key={product.id} product={product} storeSettings={storeSettings} currencies={currencies} />
                    ))}
                </div>
            </div>
        </section>
    );
}
