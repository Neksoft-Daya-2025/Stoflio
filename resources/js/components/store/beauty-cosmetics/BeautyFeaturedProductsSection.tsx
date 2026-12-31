import React from 'react';
import BeautyProductCard from './BeautyProductCard';
import { usePage, Link } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  sale_price?: number;
  cover_image?: string;
  image?: string;
  images?: string[];
  rating?: number;
  total_reviews?: number;
  reviews_count?: number;
  is_featured?: boolean;
  category?: {
    id: number;
    name: string;
  };
}

interface BeautyFeaturedProductsSectionProps {
  products?: Product[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function BeautyFeaturedProductsSection({ products = [], content, storeSettings = {}, currencies = [] }: BeautyFeaturedProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  
  const featuredProducts = products;
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  return (
    <section className="py-24 bg-white" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        
        {/* Editorial Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
          <div className="max-w-3xl">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-gray-900 leading-tight">
              {content?.title || 'Featured Products'}
            </h2>
            {content?.description && (
              <p className="mt-4 text-gray-500 text-lg leading-relaxed">
                {content.description}
              </p>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {featuredProducts.length > 0 ? (
          <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {featuredProducts.map((product) => (
              <BeautyProductCard 
                key={product.id} 
                product={product} 
                storeSettings={storeSettings} 
                currencies={currencies} 
              />
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <a
              href={generateStoreUrl('store.products', store)}
              className="inline-flex items-center gap-3 rounded-lg border-2 border-[var(--primary)] bg-white px-8 py-4 text-sm font-bold uppercase tracking-widest text-[var(--primary)] transition-colors duration-300 hover:bg-[var(--primary-light)] hover:opacity-90"
            >
              {content?.view_all_text || 'View All Products'}
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>
          </>
        ) : (
          <div className="text-center py-32 bg-white rounded-3xl border border-stone-200">
            <div className="w-20 h-20 bg-[var(--primary-light)] rounded-2xl flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-2xl font-serif text-gray-900 mb-2">No Products Available</h3>
            <p className="text-gray-500">Check back later for our curated selections.</p>
          </div>
        )}

      </div>
    </section>
  );
}