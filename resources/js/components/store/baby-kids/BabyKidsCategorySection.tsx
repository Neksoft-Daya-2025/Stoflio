import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsCategorySectionProps {
  categories?: any[];
  content?: any;
  storeContent?: any;
}

export default function BabyKidsCategorySection({ categories = [], content, storeContent }: BabyKidsCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';
  
  const displayCategories = categories && categories.length > 0 ? categories : [];
  
  return (
    <section
      className="py-20 lg:py-28 bg-[#EFECF3] relative overflow-hidden"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      {/* Subtle decorative circles in background */}
      <div className="absolute top-20 right-10 w-64 h-64 bg-[var(--primary)]/5 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-20 left-10 w-80 h-80 bg-[var(--primary)]/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-12 relative z-10">
        
        {/* CENTERED HEADER SECTION */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-[1.1] tracking-tight mb-5">
            {content?.title || 'Shop by Age'}
          </h2>
          <p className="text-base sm:text-lg text-gray-600 font-medium leading-relaxed">
            {content?.description || 'Find the perfect fit for every stage of your little one\'s growth journey.'}
          </p>
        </div>

        {/* UNIQUE HORIZONTAL CARD LAYOUT - 2 BIG + 2 SMALL */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT SIDE - TWO LARGE VERTICAL CARDS (span 7 cols) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {displayCategories.slice(0, 2).map((category, index) => (
              <Link
                key={category.id}
                href={generateStoreUrl('store.products', store) + '?category=' + category.id}
                className="group block bg-white rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-500"
              >
                {/* Image */}
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={getImageUrl(category.image) || `https://placehold.co/600x750/EAF1F3/5A8B9C?text=${encodeURIComponent(category.name)}`}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/600x750/EAF1F3/5A8B9C?text=${encodeURIComponent(category.name)}`;
                    }}
                  />
                  {/* Subtle overlay */}
                  <div className="absolute inset-0 bg-white/10 group-hover:bg-white/0 transition-colors duration-500"></div>
                </div>

                {/* Text Below */}
                <div className="p-6">
                  <h3 className="text-2xl font-extrabold text-[var(--primary)] mb-2 group-hover:opacity-80 transition-opacity duration-300">
                    {category.name}
                  </h3>
                  {category.products_count !== undefined && (
                    <p className="text-sm text-[#837398] font-medium">
                      {category.products_count} {content?.products_label || 'Products'}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>

          {/* RIGHT SIDE - TWO HORIZONTAL CARDS STACKED (span 5 cols) */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {displayCategories.slice(2, 4).map((category, index) => (
              <Link
                key={category.id}
                href={generateStoreUrl('store.products', store) + '?category=' + category.id}
                className="group flex flex-row bg-white rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-500"
              >
                {/* Image Left - Square */}
                <div className="relative w-1/2 aspect-square overflow-hidden flex-shrink-0">
                  <img
                    src={getImageUrl(category.image) || `https://placehold.co/400x400/EAF1F3/5A8B9C?text=${encodeURIComponent(category.name)}`}
                    alt={category.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/400x400/EAF1F3/5A8B9C?text=${encodeURIComponent(category.name)}`;
                    }}
                  />
                  {/* Subtle overlay */}
                  <div className="absolute inset-0 bg-white/10 group-hover:bg-white/0 transition-colors duration-500"></div>
                </div>

                {/* Text Right */}
                <div className="w-1/2 p-6 flex flex-col justify-center">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[var(--primary)] mb-2 group-hover:opacity-80 transition-opacity duration-300 leading-tight">
                    {category.name}
                  </h3>
                  {category.products_count !== undefined && (
                    <p className="text-sm text-[#837398] font-medium">
                      {category.products_count} {content?.products_label || 'Products'}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* View All Button - Below Grid (Always visible) */}
        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={generateStoreUrl('store.products', store)}
            className="inline-flex items-center justify-center w-full sm:w-auto bg-[var(--primary)] hover:opacity-90 text-white px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <span>{content?.view_all_text || 'View All Categories'}</span>
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
