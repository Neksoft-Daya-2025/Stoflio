import React from 'react';
import ProductCard from './ProductCardFixed';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FeaturedProductsSectionProps {
  title?: string;
  subtitle?: string;
  products?: any[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
}

export default function FeaturedProductsSection({
  title = "Featured Products",
  subtitle = "Discover our most popular items",
  products = [],
  content,
  storeSettings = {},
  currencies = []
}: FeaturedProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-4">{content?.title || title}</h2>
            <p className="text-gray-500 text-lg">
              {content?.description || subtitle}
            </p>
          </div>
          {products.length > 0 && (
            <Link 
              href={generateStoreUrl('store.products', store)}
              className="hidden md:inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All'}
            </Link>
          )}
        </div>
        
        {products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                {...product}
                cover_image={product.cover_image ? getImageUrl(product.cover_image) : `https://placehold.co/600x750?text=${encodeURIComponent(product.name)}`}
                storeSettings={storeSettings}
                currencies={currencies}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border border-gray-100 bg-gray-50">
            <p className="text-gray-500">No featured products available at the moment.</p>
          </div>
        )}
        
        {products.length > 0 && (
          <div className="text-center mt-12 md:hidden">
            <Link 
              href={generateStoreUrl('store.products', store)}
              className="inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All Products'}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}