import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';

interface Category {
    id: number;
    name: string;
    slug: string;
    href: string;
    image?: string;
    description?: string;
}

interface FashionCategorySectionProps {
    categories?: Category[];
    content?: any;
}

export default function FashionCategorySection({ categories = [], content }: FashionCategorySectionProps) {
    const { props } = usePage();
    const store = props.store;

    const displayCategories = categories.length > 0 ? categories : [];

    // Theme Colors
    const primaryColor = '#9A3B52'; // Vibrant Berry / Rose
    const textDark = '#4A2A33';

    const enhancedCategories = displayCategories.map((category) => ({
        ...category,
        image: category.image ? getImageUrl(category.image) : `https://placehold.co/800x800/fcfaf8/9A3B52?text=${encodeURIComponent(category.name)}`,
        description: category.description || 'Explore collection',
    }));

    return (
        <section className="bg-[#FCFAF8] py-20 lg:py-32">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                {/* Section Header - Centered Layout */}
                <div className="mx-auto mb-16 flex max-w-3xl flex-col items-center text-center">
                    <div className="mb-6 h-1 w-16 rounded-full" style={{ backgroundColor: primaryColor }}></div>
                    <h2 className="mb-4 text-3xl font-light tracking-tight md:text-5xl" style={{ color: textDark }}>
                        {content?.title || 'Shop by Category'}
                    </h2>
                    <p className="mx-auto max-w-xl text-base font-light text-gray-500 md:text-lg">
                        {content?.description || 'Curated essentials designed to elevate your everyday wardrobe.'}
                    </p>
                </div>

                {/* Bento Box Mosaic Grid - Rounded Corners */}
                {enhancedCategories.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:auto-rows-[300px] md:grid-cols-4 lg:auto-rows-[350px] lg:gap-6">
                        {enhancedCategories.map((category, index) => {
                            // Determine grid span based on index to create a mosaic pattern
                            let spanClass = 'col-span-1 row-span-1';
                            if (index === 0)
                                spanClass = 'md:col-span-2 md:row-span-2 aspect-square md:aspect-auto'; // Large left block
                            else if (index === 1)
                                spanClass = 'md:col-span-2 md:row-span-1 aspect-video md:aspect-auto'; // Wide top right block
                            else spanClass = 'md:col-span-1 md:row-span-1 aspect-square md:aspect-auto'; // Small bottom right blocks

                            return (
                                <a
                                    key={category.id}
                                    href={category.href}
                                    className={`group relative block overflow-hidden rounded-[2rem] bg-white shadow-sm transition-all duration-500 hover:shadow-xl hover:shadow-rose-900/5 ${spanClass}`}
                                >
                                    <img
                                        src={category.image}
                                        alt={category.name}
                                        className="h-full w-full transform object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src =
                                                `https://placehold.co/800x800/fcfaf8/9A3B52?text=${encodeURIComponent(category.name)}`;
                                        }}
                                    />

                                    {/* Subtle tint overlay */}
                                    <div className="absolute inset-0 bg-black/5 transition-colors duration-500 group-hover:bg-black/10"></div>

                                    {/* Clean rounded pill content box overlay */}
                                    <div className="absolute bottom-6 left-6 max-w-[85%] transform rounded-2xl border border-white/50 bg-white/95 px-6 py-4 shadow-lg backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-2 lg:bottom-8 lg:left-8">
                                        <h3 className="text-lg font-medium lg:text-xl" style={{ color: textDark }}>
                                            {category.name}
                                        </h3>
                                        <div className="mt-1 flex items-center gap-2 text-sm font-light text-gray-500">
                                            <span>{category.description}</span>
                                            <svg
                                                className="h-3 w-3 -translate-x-2 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                                style={{ color: primaryColor }}
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                            </svg>
                                        </div>
                                    </div>
                                </a>
                            );
                        })}
                    </div>
                ) : (
                    <div className="rounded-[2rem] border border-gray-100 bg-white py-32 text-center shadow-sm">
                        <p className="text-lg font-light text-gray-400">No categories available</p>
                    </div>
                )}

                {/* View All Button - Centered at bottom */}
                {enhancedCategories.length > 0 && (
                    <div className="mt-16 flex justify-center">
                        <a
                            href={generateStoreUrl('store.products', store)}
                            className="inline-flex items-center justify-center gap-3 rounded-full bg-[#9A3B52] px-8 py-4 text-sm text-white shadow-sm transition-colors duration-300 hover:bg-[#7D2E41]"
                        >
                            {content?.view_all_text || 'View All Categories'}
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </a>
                    </div>
                )}
            </div>
        </section>
    );
}
