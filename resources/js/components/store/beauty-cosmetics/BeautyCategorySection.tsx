import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Category {
  id: number;
  name: string;
  slug: string;
  image?: string;
  products_count?: number;
}

interface BeautyCategorySectionProps {
  categories: Category[];
  content?: any;
}

export default function BeautyCategorySection({ categories, content }: BeautyCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;
  
  if (!categories || categories.length === 0) return null;

  const displayCategories = categories;
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  return (
    <section className="py-20 lg:py-32 bg-[#FFFAFA] relative" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-20">
          
          {/* Left Column - Sticky Header */}
          <div className="w-full lg:w-1/3 lg:relative">
            <div className="lg:sticky lg:top-32 flex flex-col items-start">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif text-gray-900 leading-[1.1] mb-6">
                {content?.title || 'Shop by Category'}
              </h2>
              <p className="text-lg text-gray-500 font-light leading-relaxed mb-10 max-w-sm">
                {content?.description || 'Explore our thoughtfully curated collections designed to elevate your daily beauty rituals.'}
              </p>
              
              <a
                href={generateStoreUrl('store.products', store)}
                className="bg-white border-2 border-[var(--primary)] text-[var(--primary)] px-8 py-4 text-sm font-bold tracking-widest uppercase hover:opacity-90 hover:bg-[var(--primary-light)] transition-colors duration-300 rounded-lg inline-flex items-center"
              >
                {content?.view_all_text || 'View All Categories'}
                <svg className="w-4 h-4 ml-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
            </div>
          </div>

          {/* Right Column - Floating Box Grid */}
          <div className="w-full lg:w-2/3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-10">
              {displayCategories.map((category, index) => (
                <a
                  key={category.id}
                  href={generateStoreUrl('store.products', store) + '?category=' + category.id}
                  className={`group relative block w-full rounded-2xl overflow-hidden bg-[var(--primary-light)] ${index % 2 !== 0 ? 'sm:mt-16' : ''}`}
                >
                  {/* Aspect Ratio Container */}
                  <div className="relative w-full aspect-[4/5]">
                    <img
                      src={getImageUrl(category.image) || `https://placehold.co/600x800/fce7f3/be185d?text=${encodeURIComponent(category.name)}`}
                      alt={category.name}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/600x800/fce7f3/be185d?text=${encodeURIComponent(category.name)}`;
                      }}
                    />
                    
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors duration-500"></div>
                    
                    {/* Floating Info Box inside the image */}
                    <div className="absolute bottom-6 left-6 right-6">
                      <div className="bg-white/95 backdrop-blur-sm p-6 rounded-xl shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-all duration-500">
                        <h3 className="text-2xl font-serif text-gray-900 mb-1 group-hover:text-[var(--primary)] transition-colors duration-300">
                          {category.name}
                        </h3>
                        {category.products_count !== undefined && (
                          <p className="text-xs font-bold tracking-widest uppercase text-gray-400">
                          {category.products_count} {content?.products_label || 'Products'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
