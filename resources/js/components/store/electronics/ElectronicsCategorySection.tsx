import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
    slug: string;
    image?: string;
    products_count?: number;
}

interface ElectronicsCategorySectionProps {
    categories: Category[];
    content?: {
        title?: string;
        description?: string;
        view_all_text?: string;
        products_label?: string;
    };
}

export default function ElectronicsCategorySection({ categories, content }: ElectronicsCategorySectionProps) {
    const { props } = usePage();
    const store = (props as any).store;
    const storeContent = (props as any).storeContent;

    // Theme Colors
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    if (!categories || categories.length === 0) return null;

    const displayCategories = categories;

    return (
        <section 
            className="bg-slate-50 py-16"
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="mb-10">
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{content?.title || 'Shop by Category'}</h2>
                    <p className="mt-2 text-base leading-relaxed text-slate-600">
                        {content?.description || 'Explore our comprehensive range of electronics and gadgets.'}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {displayCategories.map((category) => (
                        <a
                            key={category.id}
                            href={generateStoreUrl('store.products', store) + '?category=' + category.id}
                            className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                        >
                            <div className="relative h-52 w-full overflow-hidden bg-slate-50">
                                <img
                                    src={
                                        getImageUrl(category.image) ||
                                        `https://placehold.co/600x500/f8fafc/3b82f6?text=${encodeURIComponent(category.name)}`
                                    }
                                    alt={category.name}
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                            `https://placehold.co/600x500/f8fafc/3b82f6?text=${encodeURIComponent(category.name)}`;
                                    }}
                                />
                            </div>

                            <div className="border-t border-slate-100 px-4 py-3">
                                <div className="flex items-center justify-between gap-3">
                                    <h3 className="line-clamp-1 text-base leading-snug font-semibold text-slate-900 transition-colors duration-200 group-hover:text-[var(--primary)]">
                                        {category.name}
                                    </h3>
                                    {category.products_count !== undefined && (
                                        <p className="text-xs whitespace-nowrap text-slate-500">{category.products_count} {content?.products_label || 'Products'}</p>
                                    )}
                                </div>
                            </div>
                        </a>
                    ))}
                </div>

                <div className="mt-10 text-center">
                    <a
                        href={generateStoreUrl('store.products', store)}
                        className="inline-flex items-center gap-2 rounded bg-[var(--primary)] px-8 py-3.5 font-semibold text-white shadow-lg transition-all duration-200 hover:opacity-90 hover:shadow-xl"
                    >
                        {content?.view_all_text || 'Browse All Categories'}
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </a>
                </div>
            </div>
        </section>
    );
}
