import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryCategorySectionProps {
  categories?: any[];
  content?: any;
}

export default function JewelryCategorySection({ categories = [], content }: JewelryCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;

  if (!categories || categories.length === 0) return null;

  return (
    <section className="py-24 bg-[#EAE0CB]">
      <div className="container mx-auto px-4 lg:px-12">
        {/* Header Block */}
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#0D3830] mb-4">
            {content?.title || 'Curated Collections'}
          </h2>
          <p className="text-[#0D3830] opacity-80 text-lg font-light">
            {content?.description || 'Explore our collections of fine jewelry and luxury accessories.'}
          </p>
        </div>
        
        {/* Categories Arched Window Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 lg:gap-10">
          {categories.map((category) => (
            <Link 
              key={category.id} 
              href={generateStoreUrl('store.products', store) + '?category=' + category.id}
              className="group flex flex-col items-center"
            >
              <div className="w-full aspect-[2/3] rounded-t-full rounded-b-xl overflow-hidden bg-[#0D3830] mb-6 border border-[#0D3830]/20 group-hover:border-[#0D3830] transition-all duration-700 shadow-sm relative">
                <img 
                  src={category.image ? getImageUrl(category.image) : `https://placehold.co/400x600/0D3830/EAE0CB?text=${encodeURIComponent(category.name)}`}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-[2s] ease-out group-hover:scale-110 opacity-90 group-hover:opacity-100"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/400x600/0D3830/EAE0CB?text=${encodeURIComponent(category.name)}`;
                  }}
                  loading="lazy"
                />
              </div>
              
              <div className="text-center w-full">
                <h3 className="font-serif text-lg lg:text-xl text-[#0D3830] mb-1 group-hover:opacity-70 transition-opacity duration-500">
                  {category.name}
                </h3>
                <span className="inline-flex items-center text-[10px] uppercase tracking-widest font-medium text-[#0D3830] opacity-60 group-hover:opacity-100 transition-opacity duration-500">
                  {content?.explore_text || 'Explore'}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Button */}
        <div className="mt-16 text-center">
          <Link 
            href={generateStoreUrl('store.products', store)}
            className="inline-flex items-center justify-center border border-[#0D3830] text-[#0D3830] px-12 py-4 text-sm font-medium hover:bg-[#0D3830] hover:text-[#EAE0CB] transition-colors duration-500"
          >
            <span>{ content?.view_all_text || 'View All Categories'}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
