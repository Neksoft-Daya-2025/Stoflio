import React from 'react';
import WatchesProductCard from './WatchesProductCard';
import { usePage } from '@inertiajs/react';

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

interface WatchesRelatedProductsProps {
  products: Product[];
  title?: string;
  subtitle?: string;
  storeSettings?: any;
  currencies?: any[];
}

export default function WatchesRelatedProducts({ 
  products, 
  title = 'Related Timepieces',
  subtitle = 'Discover similar watches that complement your collection',
  storeSettings = {}, 
  currencies = [] 
}: WatchesRelatedProductsProps) {
  const { props } = usePage();
  const store = props.store;

  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section className="relative overflow-hidden py-20 lg:py-28">
      <div className="container relative z-10 mx-auto px-4 sm:px-8 lg:px-12">
        <div className="mb-12 flex max-w-3xl flex-col gap-4">
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C39F6F]">
              Curated Match
            </span>
          </div>
          <h2 className="break-words font-serif text-3xl tracking-tight text-[#0A192F] sm:text-4xl md:text-5xl">
            {title}
          </h2>
          <p className="max-w-2xl text-sm font-light leading-7 text-[#475569]">
            {subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {products.slice(0, 4).map((product) => (
            <WatchesProductCard
              key={product.id}
              product={product}
              store={store}
              storeSettings={storeSettings}
              currencies={currencies}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
