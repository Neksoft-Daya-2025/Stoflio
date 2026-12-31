import React from 'react';
import { Link } from '@inertiajs/react';
import PerfumeProductCard from './PerfumeProductCard';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface PerfumeTrendingProductsSectionProps {
  products?: any[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function PerfumeTrendingProductsSection({ 
  products = [], 
  content, 
  storeSettings, 
  currencies
}: PerfumeTrendingProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const storeContent = (props as any).storeContent;

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  
  return (
    <section 
      className="py-24 bg-white"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto">

          {/* Section Header */}
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif text-[var(--primary)] mb-6">
              {content?.title || 'Trending Selections'}
            </h2>
            <p className="text-lg text-gray-600 font-light leading-relaxed max-w-2xl">
              {content?.description || 'The most sought-after fragrances of the season - capturing the essence of contemporary luxury and timeless elegance.'}
            </p>
          </div>

          {/* Products Grid */}
          {products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.slice(0, 8).map((product) => (
                <PerfumeProductCard
                  key={product.id}
                  product={product}
                  storeSettings={storeSettings}
                  currencies={currencies}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-[#F5EDE6] rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-2xl font-serif text-[var(--primary)] mb-4">No Trending Products Yet</h3>
              <p className="text-gray-600 font-light max-w-md mx-auto">
                Our trending selection of popular fragrances will be available soon.
              </p>
            </div>
          )}

          {/* Bottom CTA */}
          <div className="text-center mt-16">
            <Link
              href={generateStoreUrl('store.products', store)}
              className="inline-block px-10 py-4 border border-[var(--primary)] text-[var(--primary)] text-[11px] font-bold tracking-[0.15em] uppercase rounded-sm hover:bg-[var(--primary)] hover:text-white transition-all duration-500"
            >
              {content?.view_all_text || 'Explore All Fragrances'}
            </Link>
          </div>

        </div>
      </div>
    </section>
  );
}
