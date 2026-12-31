import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface PerfumeCategorySectionProps {
  categories?: any[];
  content?: any;
}

export default function PerfumeCategorySection({ categories = [], content }: PerfumeCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;
  const storeContent = (props as any).storeContent;

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  if (!categories || categories.length === 0) return null;


  return (
    <section
      className="py-24 bg-[var(--primary)]"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto">

          {/* Section Header */}
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif text-[#F5EDE6] mb-6">
              {content?.title || 'Fragrance Families'}
            </h2>
            <p className="text-lg text-[#F5EDE6]/80 font-light max-w-2xl">
              {content?.description || 'Explore our carefully curated fragrance categories.'}
            </p>
          </div>

          {/* Bento Grid — Desktop */}
          <div className="hidden lg:grid grid-cols-12 grid-rows-2 gap-4 h-[560px]">
            {categories[0] && (
              <CategoryCard
                category={categories[0]}
                index={0}
                store={store}
                content={content}
                className="col-span-5 row-span-2"
              />
            )}
            {categories[1] && (
              <CategoryCard
                category={categories[1]}
                index={1}
                store={store}
                content={content}
                className="col-span-3 row-span-2"
              />
            )}
            {categories[2] && (
              <CategoryCard
                category={categories[2]}
                index={2}
                store={store}
                content={content}
                className="col-span-4 row-span-1"
              />
            )}
            {categories[3] && (
              <CategoryCard
                category={categories[3]}
                index={3}
                store={store}
                content={content}
                className="col-span-4 row-span-1"
              />
            )}
          </div>

          {/* Mobile fallback — 1 column on mobile, 2 on sm */}
          <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((category, index) => (
              <CategoryCard
                key={category.id}
                category={category}
                index={index}
                store={store}
                content={content}
                className="aspect-[4/5] sm:aspect-[3/4]"
              />
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <Link
              href={generateStoreUrl('store.products', store)}
              className="inline-block px-10 py-4 border border-[#F5EDE6] text-[#F5EDE6] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[#F5EDE6] hover:text-[var(--primary)] transition-all duration-500"
            >
              {content?.view_all_text || 'View All Collections'}
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}

interface CategoryCardProps {
  category: any;
  index: number;
  store: any;
  content?: any;
  className?: string;
}

function CategoryCard({ category, index, store, content, className = '' }: CategoryCardProps) {
  const number = String(index + 1).padStart(2, '0');

  return (
    <Link
      href={generateStoreUrl('store.products', store) + '?category=' + category.id}
      className={`group relative block overflow-hidden rounded-sm ${className}`}
    >
      {/* Background Image */}
      <img
        src={getImageUrl(category.image) || `https://placehold.co/600x600/E8D8CE/B5603E?text=${encodeURIComponent(category.name)}`}
        alt={category.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
        onError={(e) => {
          (e.target as HTMLImageElement).src = `https://placehold.co/600x600/E8D8CE/B5603E?text=${encodeURIComponent(category.name)}`;
        }}
      />

      {/* Bottom gradient overlay */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none"></div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
        <span className="block text-xs sm:text-[14px] text-[#F5EDE6] font-serif font-medium mb-1">
          {category.products_count || 0} {content?.products_label || 'Products'}
        </span>
        <div className="w-6 h-[1.5px] bg-[#F5EDE6]/60 mb-2"></div>
        <h3 className="text-xl sm:text-2xl font-serif text-[#F5EDE6] mb-1 leading-tight">
          {category.name}
        </h3>
        <span className="inline-block text-[10px] sm:text-xs font-semibold tracking-[0.1em] uppercase text-[#E8825A] group-hover:text-[#F5EDE6] transition-colors duration-500">
          {content?.explore_text || 'Discover Collection'}
        </span>
      </div>
    </Link>
  );
}