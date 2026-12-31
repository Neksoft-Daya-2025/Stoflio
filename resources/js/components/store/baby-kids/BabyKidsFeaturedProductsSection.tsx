import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { BabyKidsProductCard } from '@/components/store/baby-kids';
import { useStoreCurrency } from '@/hooks/use-store-currency';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  sale_price?: number;
  image?: string;
  cover_image?: string;
  variants?: any[];
  is_featured: boolean;
}

interface BabyKidsFeaturedProductsSectionProps {
  products?: Product[];
  content?: any;
  storeSettings?: any;
  currencies?: any[];
  storeContent?: any;
}

export default function BabyKidsFeaturedProductsSection({ 
  products = [], 
  content, 
  storeSettings,
  currencies = [],
  storeContent,
}: BabyKidsFeaturedProductsSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  return (
    <section
      className="py-20 lg:py-28 bg-white"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-[1.1] tracking-tight mb-5">
            {content?.title || 'Parent Favorites'}
          </h2>
          <p className="text-base sm:text-lg text-gray-600 font-medium leading-relaxed">
            {content?.description || 'Loved by parents and kids alike - these bestsellers combine comfort, durability, and adorable designs.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.length > 0 ? products.map((product) => (
            <BabyKidsProductCard
              key={product.id}
              product={product}
              storeSettings={storeSettings}
              currencies={currencies}
              storeContent={storeContent}
            />
          )) : (
            [...Array(8)].map((_, index) => (
              <BabyKidsProductCard
                key={index}
                product={{
                  id: index,
                  name: `Adorable Baby Outfit ${index + 1}`,
                  slug: `baby-outfit-${index + 1}`,
                  price: 29.99,
                  image: `https://placehold.co/400x400/fef7f7/ec4899?text=Baby+Product+${index + 1}`
                }}
                storeSettings={storeSettings}
                currencies={currencies}
                storeContent={storeContent}
              />
            ))
          )}
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={generateStoreUrl('store.products', store)}
            className="inline-flex items-center justify-center w-full sm:w-auto bg-[var(--primary)] hover:opacity-90 text-white px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <span>{content?.view_all_text || 'View All Products'}</span>
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
