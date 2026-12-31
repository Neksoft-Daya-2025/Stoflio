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

interface WatchesTrendingProductsSectionProps {
  products: Product[];
  content?: any;
  stats?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function WatchesTrendingProductsSection({
  products,
  content,
  storeSettings = {},
  currencies = []
}: WatchesTrendingProductsSectionProps) {
  if (!products || products.length === 0) {
    return null;
  }

  const { props } = usePage();
  const store = props.store;

  return (
    <section className="relative overflow-hidden bg-white py-24 lg:py-32">
      <div className="absolute left-0 top-1/2 h-[1px] w-24 bg-[#C39F6F] opacity-30 pointer-events-none"></div>
      <div className="absolute right-0 top-1/3 h-[1px] w-16 bg-[#C39F6F] opacity-30 pointer-events-none"></div>

      <div className="container relative z-10 mx-auto px-4 sm:px-8 lg:px-12">
        <div className="mb-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-4">
              <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C39F6F]">
                {content?.badge_text || 'Collector Demand'}
              </span>
            </div>
            <h2 className="max-w-3xl font-serif text-4xl tracking-tight text-[#0A192F] md:text-5xl">
              {content?.title || 'Trending Timepieces'}
            </h2>
            <p className="mt-4 max-w-2xl text-sm font-light leading-7 text-[#475569]">
              {content?.description || 'The watches collectors are comparing now, selected for movement, material, and lasting presence.'}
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

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {products.slice(0, 8).map((product) => (
            <WatchesProductCard
              key={product.id}
              product={product}
              store={store}
              storeSettings={storeSettings}
              currencies={currencies}
            />
          ))}
        </div>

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
    </section>
  );
}
