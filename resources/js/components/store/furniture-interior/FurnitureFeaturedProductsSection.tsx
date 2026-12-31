import React from 'react';
import { usePage } from '@inertiajs/react';
import FurnitureProductCard from './FurnitureProductCard';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureFeaturedProductsSectionProps {
  products?: any[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

const FurnitureFeaturedProductsSection: React.FC<FurnitureFeaturedProductsSectionProps> = ({
  products = [],
  content,
  storeSettings,
  currencies
}) => {
  const { props } = usePage();
  const store = props.store || {};

  return (
    <section className="py-16 lg:py-18 bg-white">
      <div className="container mx-auto px-6 lg:px-12">

        {/* Header — Centered */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-4">
            {content?.title || 'Designer Favorites'}
          </h2>
          <p className="text-[#2C2A28]/60 font-light leading-relaxed max-w-2xl mx-auto">
            {content?.description || 'Handpicked pieces by our interior design experts — statement furniture that defines contemporary living.'}
          </p>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.length > 0
            ? products.slice(0, 8).map((product) => (
                <FurnitureProductCard
                  key={product.id}
                  product={product}
                  storeSettings={storeSettings}
                  currencies={currencies}
                />
              ))
            : Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-white rounded-2xl overflow-hidden border border-[#E8E4DE] animate-pulse">
                  <div className="aspect-[4/5] bg-[#F5F2EC]"></div>
                  <div className="p-5 space-y-3">
                    <div className="h-3 bg-[#E8E4DE] rounded-full w-1/3"></div>
                    <div className="h-5 bg-[#E8E4DE] rounded-full w-3/4"></div>
                    <div className="h-px bg-[#E8E4DE]"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-[#E8E4DE] rounded-full w-1/4"></div>
                      <div className="h-9 w-24 bg-[#E8E4DE] rounded-full"></div>
                    </div>
                  </div>
                </div>
              ))}
        </div>

        {/* View All — Centered below grid */}
        <div className="mt-12 text-center">
          <a
            href={generateStoreUrl('store.products', store)}
            className="inline-flex px-10 py-4 border border-[#2C2A28]/20 text-[#2C2A28] text-sm font-medium rounded-full hover:bg-[#2C2A28] hover:text-[#F5F2EC] transition-colors duration-500"
          >
            {content?.view_all_text || 'View All Products'}
          </a>
        </div>

      </div>
    </section>
  );
};

export default FurnitureFeaturedProductsSection;
