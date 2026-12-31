import React from 'react';
import { usePage } from '@inertiajs/react';
import WatchesProductCard from './WatchesProductCard';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number;
  cover_image?: string;
  slug: string;
  stock: number;
  is_active: boolean;
  variants?: any;
  category?: {
    name: string;
  };
}

interface WatchesFeaturedProductsSectionProps {
  products: Product[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function WatchesFeaturedProductsSection({
  products,
  content,
  storeSettings = {},
  currencies = []
}: WatchesFeaturedProductsSectionProps) {
  if (!products || products.length === 0) {
    return null;
  }

  const { props } = usePage();
  const store = props.store;

  return (
    <section className="relative py-24 lg:py-32 bg-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-8 lg:px-12 relative z-10">

        {/* Left-Aligned Header - Exactly matching Category Section */}
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-[2px] bg-[#C39F6F]"></div>
              <span className="text-[#C39F6F] text-xs font-bold tracking-[0.2em] uppercase">
                {content?.badge_text || 'Featured Selection'}
              </span>
            </div>
            <h2 className="text-4xl md:text-5xl font-serif text-[#0A192F] tracking-tight">
              {content?.title || 'Master Collection'}
            </h2>
            <p className="mt-4 text-sm text-[#475569] font-light max-w-xl">
              {content?.description || 'Handpicked by our horologists - exceptional timepieces that represent the pinnacle of watchmaking excellence.'}
            </p>
          </div>

          <div className="hidden md:block">
            {products.length > 0 && (
              <a
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase text-[#0A192F] hover:text-[#C39F6F] transition-colors duration-300 group"
              >
                <span>{content?.view_all_text || 'View All Timepieces'}</span>
                <div className="w-8 h-[1px] bg-[#0A192F] group-hover:bg-[#C39F6F] group-hover:w-12 transition-all duration-500 relative">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 border-t border-r border-[#0A192F] group-hover:border-[#C39F6F] transform rotate-45 transition-colors duration-500"></div>
                </div>
              </a>
            )}
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
          {products.map((product) => (
            <WatchesProductCard
              key={product.id}
              product={product}
              store={store}
              storeSettings={storeSettings}
              currencies={currencies}
            />
          ))}
        </div>

        {/* Mobile View All Button - Exactly matching Category Section */}
        {products.length > 0 && (
          <div className="mt-12 text-center md:hidden">
            <a
              href={generateStoreUrl('store.products', store)}
              className="inline-block border-2 border-[#0A192F] text-[#0A192F] px-10 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-[#0A192F] hover:text-white transition-colors duration-300 rounded-sm"
            >
              {content?.view_all_text || 'View All Timepieces'}
            </a>
          </div>
        )}
      </div>

      {/* Decorative Minimalist Accents */}
      <div className="absolute left-0 top-1/2 w-24 h-[1px] bg-[#C39F6F] opacity-30 pointer-events-none"></div>
      <div className="absolute right-0 top-1/3 w-16 h-[1px] bg-[#C39F6F] opacity-30 pointer-events-none"></div>
    </section>
  );
}
