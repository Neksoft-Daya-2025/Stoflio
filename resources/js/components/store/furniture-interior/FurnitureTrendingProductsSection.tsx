import React from 'react';
import { usePage } from '@inertiajs/react';
import FurnitureProductCard from './FurnitureProductCard';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureTrendingProductsSectionProps {
  products?: any[];
  content?: any;
  stats?: any;
  storeSettings?: any;
  currencies?: any[];
  designProcess?: any;
}

function FurnitureTrendingProductsSection({
  products = [],
  content,
  stats,
  storeSettings,
  currencies,
  designProcess
}: FurnitureTrendingProductsSectionProps) {
  const { props } = usePage();
  const store = props.store || {};

  return (
    <section className="pt-16 lg:pt-18 bg-white">
      <div className="container mx-auto px-6 lg:px-12">

        {/* Header — Centered */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-4">
            {content?.title || 'Trending Designs'}
          </h2>
          <p className="text-[#2C2A28]/60 font-light leading-relaxed max-w-2xl mx-auto">
            {content?.description || 'The most popular pieces transforming homes this season.'}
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
                  <div className="aspect-[4/5] bg-[#E8E4DE]"></div>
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

        {/* View All — directly below grid */}
        <div className="mt-12 text-center">
          <a
            href={generateStoreUrl('store.products', store)}
            className="inline-flex px-10 py-4 border border-[#2C2A28]/20 text-[#2C2A28] text-sm font-medium rounded-full hover:bg-[#2C2A28] hover:text-[#F5F2EC] transition-colors duration-500"
          >
            {content?.view_all_text || 'View All Products'}
          </a>
        </div>

      </div>

      {/* ── Design Process — Full Width Espresso Block (like Category section) ── */}
      <div className="mt-20 bg-[#2C2A28] py-16 lg:py-20">
        <div className="container mx-auto px-6 lg:px-12">

          <div className="text-center mb-14">
            <h2 className="text-3xl lg:text-4xl font-serif text-[#F5F2EC] leading-[1.1] mb-4">
              {designProcess?.title || 'Our Design Process'}
            </h2>
            <p className="text-[#F5F2EC]/60 font-light max-w-2xl mx-auto">
              {designProcess?.description || 'From concept to completion, we guide you through every step.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {(designProcess?.steps || [
              { step: '01', title: 'Consultation', description: 'Understanding your vision and needs' },
              { step: '02', title: 'Design', description: '3D visualization and planning' },
              { step: '03', title: 'Selection', description: 'Curating the perfect pieces' },
              { step: '04', title: 'Installation', description: 'Professional setup and styling' }
            ]).map((item: any, index: number) => (
              <div key={index} className="group text-center">
                <div className="w-14 h-14 border border-[#9A7E64]/40 text-[#9A7E64] rounded-full flex items-center justify-center text-lg font-serif mx-auto mb-5 group-hover:bg-[#9A7E64] group-hover:text-white transition-colors duration-500">
                  {item.step}
                </div>
                <h4 className="text-base font-serif text-[#F5F2EC] mb-2 group-hover:text-[#9A7E64] transition-colors duration-300">{item.title}</h4>
                <p className="text-[#F5F2EC]/50 text-sm font-light leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

        </div>
      </div>

    </section>
  );
}

export default FurnitureTrendingProductsSection;
