import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';
import { FashionProductCard } from './';

interface Product {
    id: number;
    name: string;
    price: number;
    sale_price?: number;
    cover_image?: string;
    slug: string;
    href?: string;
}

interface FashionFeaturedProductsSectionProps {
    products?: Product[];
    content?: any;
    storeSettings?: any;
    currencies?: any[];
}

export default function FashionFeaturedProductsSection({
    products = [],
    content,
    storeSettings = {},
    currencies = [],
}: FashionFeaturedProductsSectionProps) {
    const { props } = usePage();
    const store = props.store;

    // Theme Colors
    const primaryColor = '#9A3B52'; // Vibrant Berry / Rose
    const textDark = '#4A2A33';

    const enhancedProducts = products.map((product) => ({
        ...product,
        href: product.href || generateStoreUrl('store.product', store, { id: product.id }),
    }));

    return (
        <section className="bg-white py-20 lg:py-32">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                {/* Section Header - Centered Layout */}
                <div className="mx-auto mb-16 flex max-w-3xl flex-col items-center text-center">
                    <div className="mb-6 h-1 w-16 rounded-full" style={{ backgroundColor: primaryColor }}></div>
                    <h2 className="mb-4 text-3xl font-light tracking-tight md:text-5xl" style={{ color: textDark }}>
                        {content?.title || "Editor's Picks"}
                    </h2>
                    <p className="mx-auto max-w-xl text-base font-light text-gray-500 md:text-lg">
                        {content?.description || "Handpicked by our style experts - the must-have pieces that define this season's trends."}
                    </p>
                </div>

                {enhancedProducts.length > 0 ? (
                    <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                        {enhancedProducts.map((product) => (
                            <FashionProductCard key={product.id} product={product as any} storeSettings={storeSettings} currencies={currencies} />
                        ))}
                    </div>
                    <div className="mt-12 flex justify-center">
                        <a
                            href={generateStoreUrl('store.products', store)}
                            className="inline-flex items-center justify-center gap-3 rounded-full bg-[#9A3B52] px-8 py-4 text-sm text-white shadow-sm transition-colors duration-300 hover:bg-[#7D2E41]"
                        >
                            {content?.view_all_text || 'View All Products'}
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </a>
                    </div>
                    </>
                ) : (
                    <div className="rounded-[2rem] border border-gray-100 bg-[#FCFAF8] py-24 text-center shadow-sm">
                        <p className="text-lg font-light text-gray-400">No featured products available.</p>
                    </div>
                )}
            </div>
        </section>
    );
}
