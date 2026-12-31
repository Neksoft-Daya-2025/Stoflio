import React from 'react';
import CarsProductCard from './CarsProductCard';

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
}

interface CarsRelatedProductsProps {
  products: Product[];
  title: string;
  subtitle: string;
  storeSettings?: any;
  currencies?: any[];
}

export default function CarsRelatedProducts({ 
  products, 
  title, 
  subtitle, 
  storeSettings = {}, 
  currencies = [] 
}: CarsRelatedProductsProps) {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-[#F5F5F5]">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="md:w-[65%] lg:w-[70%]">
            <h2 className="text-4xl lg:text-5xl font-black text-[#111827] uppercase tracking-tight mb-4">
              {title || 'RELATED PARTS'}
            </h2>
            <p className="text-base text-[#5A5A5A] max-w-2xl leading-relaxed">
              {subtitle || 'Explore more performance upgrades matching your vehicle specifications.'}
            </p>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {products.slice(0, 4).map((product) => (
            <CarsProductCard
              key={product.id}
              product={product}
              storeSettings={storeSettings}
              currencies={currencies}
            />
          ))}
        </div>
      </div>
    </section>
  );
}