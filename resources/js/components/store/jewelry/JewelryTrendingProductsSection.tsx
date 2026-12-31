import React from 'react';
import JewelryProductCard from './JewelryProductCard';
import { Link, usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryTrendingProductsSectionProps {
  products?: any[];
  content?: any;
  stats?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function JewelryTrendingProductsSection({ products = [], content, stats, storeSettings = {}, currencies = [] }: JewelryTrendingProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const trendingStats = [
    {
      value: stats?.stat1_value || '95%',
      label: stats?.stat1_label || 'Customer Satisfaction',
    },
    {
      value: stats?.stat2_value || '24/7',
      label: stats?.stat2_label || 'Concierge Service',
    },
    {
      value: stats?.stat3_value || 'Lifetime',
      label: stats?.stat3_label || 'Warranty Support',
    },
  ];

  return (
    <section className="bg-white py-24">
      <div className="container mx-auto px-4 lg:px-12">
        <div className="mb-16 text-center">
          <h2 className="mb-5 font-serif text-4xl text-[#0D3830] lg:text-5xl">
            {content?.title || 'Coveted Now'}
          </h2>
          <p className="mx-auto max-w-2xl font-light leading-relaxed text-stone-500">
            {content?.description || 'The most sought-after pieces from our collection, selected for refined styling and lasting luxury.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-3 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <JewelryProductCard key={product.id} product={product} storeSettings={storeSettings} currencies={currencies} />
          ))}
        </div>

        <div className="mt-16 text-center">
          <Link
            href={generateStoreUrl('store.products', store)}
            className="inline-flex items-center justify-center border border-[#0D3830] px-12 py-4 text-sm font-medium tracking-wide text-[#0D3830] transition-colors duration-500 hover:bg-[#0D3830] hover:text-[#EAE0CB]"
          >
            {content?.view_all_text || 'View All Pieces'}
          </Link>
        </div>

        <div className="mt-20 border-y border-[#0D3830]/15 bg-white py-8">
          <div className="grid grid-cols-1 divide-y divide-[#0D3830]/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {trendingStats.map((item, index) => (
              <div key={`${item.label}-${index}`} className="flex items-center justify-between gap-6 px-4 py-5 sm:block sm:px-8 sm:py-2 sm:text-center">
                <span className="block font-serif text-3xl text-[#0D3830] lg:text-4xl">{item.value}</span>
                <span className="block max-w-[10rem] text-right text-[11px] font-medium uppercase tracking-[0.24em] text-[#0D3830]/55 sm:mx-auto sm:mt-3 sm:text-center">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
