import React from 'react';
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

interface WatchesCategorySectionProps {
  categories: Category[];
  content?: any;
}

export default function WatchesCategorySection({ categories, content }: WatchesCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="py-24 bg-[#F0F4F8] relative overflow-hidden">
      <div className="container mx-auto px-4 sm:px-8 lg:px-12 relative z-10">

        {/* Left-Aligned Header */}
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-[2px] bg-[#C39F6F]"></div>
              <span className="text-[#C39F6F] text-xs font-bold tracking-[0.2em] uppercase">
                {content?.badge_text || 'Shop by Collection'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-serif text-[#0A192F] tracking-tight">
              {content?.title || 'Explore The Collections'}
            </h2>
            <p className="mt-4 text-sm text-[#475569] font-light max-w-xl">
              {content?.description || 'Discover our meticulously curated selection of timepieces.'}
            </p>
          </div>

          <div className="hidden md:block">
            <a
              href={generateStoreUrl('store.products', store)}
              className="inline-flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase text-[#0A192F] hover:text-[#C39F6F] transition-colors duration-300 group"
            >
              <span>{content?.view_all_text || 'View Entire Catalog'}</span>
              <div className="w-8 h-[1px] bg-[#0A192F] group-hover:bg-[#C39F6F] group-hover:w-12 transition-all duration-500 relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-[#0A192F] group-hover:border-[#C39F6F] transform rotate-45 transition-colors duration-500"></div>
              </div>
            </a>
          </div>
        </div>

        {/* The Sleek Staggered Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {categories.slice(0, 4).map((category, index) => (
            <div
              key={category.id}
              className={`w-full ${index % 2 !== 0 ? 'lg:mt-12' : ''}`}
            >
              <a
                href={generateStoreUrl('store.products', store) + '?category=' + category.id}
                className="group block relative rounded-sm overflow-hidden"
              >
                {/* Compact Portrait Image */}
                <div className="relative aspect-[4/5] bg-[#0A192F]">
                  <img
                    src={getImageUrl(category.image) || `https://placehold.co/600x800/0A192F/C39F6F?text=${encodeURIComponent(category.name)}`}
                    alt={category.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-1000 ease-out opacity-90 group-hover:opacity-100"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/600x800/0A192F/C39F6F?text=${encodeURIComponent(category.name)}`;
                    }}
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A192F] via-[#0A192F]/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500 pointer-events-none"></div>


                  {/* Internal Text Container */}
                  <div className="absolute bottom-0 left-0 w-full p-6 text-left transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className="font-serif text-xl md:text-2xl text-white mb-1 group-hover:text-[#C39F6F] transition-colors duration-300">
                      {category.name}
                    </h3>
                    <div className="flex items-center gap-3">
                      <span className="text-[#C39F6F] text-[9px] font-bold tracking-[0.2em] uppercase">
                        {category.products_count || 0} {content?.products_label || 'Models'}
                      </span>
                      <div className="w-4 h-[1px] bg-[#C39F6F] opacity-0 group-hover:opacity-100 group-hover:w-8 transition-all duration-500"></div>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          ))}
        </div>

        {/* Mobile View All Button */}
        {categories.length > 0 && (
          <div className="mt-12 text-center md:hidden">
            <a
              href={generateStoreUrl('store.products', store)}
              className="inline-block border-2 border-[#0A192F] text-[#0A192F] px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#0A192F] hover:text-white transition-colors duration-300 rounded-sm"
            >
              {content?.view_all_text || 'View Entire Catalog'}
            </a>
          </div>
        )}

      </div>
    </section>
  );
}
