import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import JewelryProductCard from './JewelryProductCard';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryFeaturedProductsSectionProps {
  products?: any[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function JewelryFeaturedProductsSection({ products = [], content, storeSettings = {}, currencies = [] }: JewelryFeaturedProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 lg:px-12">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#0D3830] mb-5">
            {content?.title || 'Signature Pieces'}
          </h2>
          <p className="text-stone-500 font-light max-w-2xl mx-auto leading-relaxed">
            {content?.description || 'Handpicked masterpieces that embody our commitment to exceptional craftsmanship and timeless beauty.'}
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-14">
          {products.map((product) => (
            <JewelryProductCard key={product.id} product={product} storeSettings={storeSettings} currencies={currencies} />
          ))}
        </div>

        {/* View All Products */}
        <div className="text-center mt-16">
          <Link
            href={generateStoreUrl('store.products', store)}
            className="inline-flex items-center justify-center bg-[#0D3830] text-[#EAE0CB] px-12 py-4 text-sm font-medium tracking-wide hover:bg-white hover:text-[#0D3830] border border-[#0D3830] transition-colors duration-500"
          >
            {content?.view_all_text || 'View All Pieces'}
          </Link>
        </div>
      </div>
    </section>
  );
}