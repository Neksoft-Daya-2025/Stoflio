import React from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Category {
  id: number;
  name: string;
  slug: string;
  href: string;
  image?: string;
  description?: string;
}

interface CategorySectionProps {
  title?: string;
  categories?: Category[];
  content?: any;
}

export default function CategorySection({
  title = "Shop by Category",
  categories = [],
  content
}: CategorySectionProps) {
  const { props } = usePage();
  const store = props.store;
  
  const displayCategories = categories.length > 0 ? categories : [];
  
  const enhancedCategories = displayCategories.map(category => ({
    ...category,
    image: category.image ? getImageUrl(category.image) : `https://placehold.co/600x800?text=${encodeURIComponent(category.name)}`,
    description: category.description || 'Discover',
  }));

  return (
    <section className="py-24 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16">
          <div className="max-w-2xl">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-4">{content?.title || title}</h2>
            <p className="text-gray-500 text-lg">
              {content?.description || 'Browse our carefully curated collections.'}
            </p>
          </div>
          {enhancedCategories.length > 0 && (
            <a 
              href={generateStoreUrl('store.products', store)}
              className="hidden md:inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All'}
            </a>
          )}
        </div>
        
        {enhancedCategories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {enhancedCategories.map((category) => (
              <a 
                key={category.id} 
                href={category.href}
                className="group block"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-6">
                  <img 
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-in-out"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/600x800?text=${encodeURIComponent(category.name)}`;
                    }}
                  />
                </div>
                <h3 className="text-lg font-bold text-gray-900 group-hover:text-gray-600 transition-colors uppercase tracking-wide">
                  {category.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {category.description}
                </p>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No categories available at the moment.</p>
          </div>
        )}
        
        {enhancedCategories.length > 0 && (
          <div className="mt-12 text-center md:hidden">
            <a 
              href={generateStoreUrl('store.products', store)}
              className="inline-flex items-center text-sm font-semibold uppercase tracking-widest text-gray-900 hover:text-gray-600 transition-colors border-b-2 border-gray-900 pb-1"
            >
              {content?.view_all_text || 'View All Categories'}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}