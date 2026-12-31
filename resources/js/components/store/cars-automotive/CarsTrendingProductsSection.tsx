import React from 'react';
import CarsProductCard from './CarsProductCard';
import { TrendingUp, ChevronRight } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  price: number;
  sale_price?: number;
  cover_image?: string;
  stock: number;
  is_active: boolean;
  variants?: any;
  category?: {
    name: string;
  };
  average_rating?: number;
  total_reviews?: number;
  reviews_count?: number;
  rating?: number;
}

interface TrendingContent {
  title?: string;
  description?: string;
  view_all_text?: string;
}

interface CarsTrendingProductsSectionProps {
  products: Product[];
  content?: TrendingContent;
  storeSettings?: any;
  currencies?: any[];
  stats?: any;
  designProcess?: any;
}

export default function CarsTrendingProductsSection({ 
  products, 
  content, 
  storeSettings = {}, 
  currencies = [] 
}: CarsTrendingProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const trendingContent = content || {};

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        {/* Header & Action Button - Same as Featured Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          {/* Left Side (Title & Subtitle) */}
          <div className="md:w-[65%] lg:w-[70%]">
            <h2 className="text-4xl lg:text-5xl font-black text-[#111827] uppercase tracking-tight mb-4">
            {trendingContent.title || 'Trending Now'}
            </h2>
            <p className="text-base text-[#5A5A5A] max-w-2xl leading-relaxed">
              {trendingContent.description || 'Most popular performance parts flying off the shelves. Join thousands of enthusiasts upgrading their rides.'}
            </p>
          </div>

          {/* Right Side (Button) */}
          {products.length > 0 && (
            <div className="md:w-[35%] lg:w-[30%] flex md:justify-end shrink-0">
              <a
                href={generateStoreUrl('store.products', store)}
                className="inline-flex items-center px-8 py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group w-full md:w-auto justify-center"
              >
                {trendingContent.view_all_text || 'VIEW ALL PRODUCTS'}
                <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
              </a>
            </div>
          )}
        </div>

        {/* Products Grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.slice(0, 8).map((product) => (
              <CarsProductCard
                key={product.id}
                product={product}
                storeSettings={storeSettings}
                currencies={currencies}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="bg-[#F4F5F7] border border-gray-200 p-12 rounded-none">
              <div className="text-gray-400 mb-4">
                <TrendingUp className="w-12 h-12 mx-auto" strokeWidth={1.5} />
              </div>
              <h3 className="text-lg font-black text-[#111827] uppercase tracking-tight mb-2">No Trending Products</h3>
              <p className="text-sm text-gray-500">Trending products will appear here once they are added.</p>
            </div>
          </div>
        )}

        {/* Products Grid Ends */}
      </div>
    </section>
  );
}