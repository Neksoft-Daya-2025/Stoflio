import React from 'react';
import { ChevronRight, CircleDot, ArmchairIcon as Seat, CarFront, Settings } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface Category {
  id: number;
  name: string;
  slug?: string;
  image?: string;
  products_count?: number;
}

interface CategoryContent {
  title?: string;
  description?: string;
  view_all_text?: string;
  explore_text?: string;
  products_label?: string;
}

interface CarsCategorySectionProps {
  categories: Category[];
  content?: CategoryContent;
}

// Icon map for categories
const categoryIcons: { [key: string]: any } = {
  'mag wheels': CircleDot,
  'seat covers': Seat,
  'car covers': CarFront,
  'accessories': Settings,
};

export default function CarsCategorySection({ categories, content }: CarsCategorySectionProps) {
  const { props } = usePage();
  const store = props.store;
  const categoryContent = content || {};

  // Get icon for category
  const getIconForCategory = (categoryName: string) => {
    const key = categoryName.toLowerCase();
    return categoryIcons[key] || Settings;
  };

  return (
    <section className="py-20 bg-[#F5F5F5] overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Left Side - Header */}
          <div className="w-full lg:w-[380px] flex-shrink-0">
            {/* Title */}
            <h2 className="text-5xl lg:text-6xl font-black mb-6 leading-tight text-[#111827] uppercase tracking-tight">
            {categoryContent.title || 'Shop by Category'}
            </h2>

            {/* Description */}
            <p className="text-[#5A5A5A] text-base leading-relaxed mb-8 max-w-md">
              {categoryContent.description || 'Find the perfect parts and accessories for your vehicle, from performance upgrades to essential maintenance components.'}
            </p>

            {/* View All Button */}
            <a
              href={generateStoreUrl('store.products', store)}
              className="inline-flex items-center px-6 py-3.5 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group"
            >
              {categoryContent.view_all_text || 'VIEW ALL CATEGORIES'}
              <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
            </a>
          </div>

          {/* Right Side - Category Cards Asymmetric Grid */}
          <div className="flex-1 w-full">
            {/* Top Row - Asymmetric (60-40 split, taller) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 mb-3">
              {/* Card 1 - Larger left (60-65%) */}
              {categories[0] && (
                <a
                  href={generateStoreUrl('store.products', store) + '?category=' + categories[0].id}
                  className="group relative bg-[#0D0D0D] overflow-hidden rounded-none block col-span-1 md:col-span-7 h-[220px] md:h-[400px]"
                >
                  <div className="absolute inset-0">
                    <img
                      src={getImageUrl(categories[0].image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80`}
                      alt={categories[0].name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <h3 className="text-white text-2xl font-black tracking-tight uppercase mb-2">{categories[0].name}</h3>
                    <div className="w-12 h-0.5 bg-[#CC0000] mb-3"></div>
                    <p className="text-white/90 text-sm mb-4 leading-relaxed">
                      {categories[0].products_count ? `${categories[0].products_count} ${categoryContent.products_label || 'Products'}` : categoryContent.products_label || 'Products'}
                    </p>
                    <div className="flex items-center text-white text-[11px] font-bold tracking-[0.1em] uppercase group-hover:text-[#CC0000] transition-colors">
                      {categoryContent.explore_text || 'EXPLORE COLLECTION'}
                      <ChevronRight className="ml-1 w-4 h-4" strokeWidth={3} />
                    </div>
                  </div>
                </a>
              )}

              {/* Card 2 - Smaller right (35-40%) */}
              {categories[1] && (
                <a
                  href={generateStoreUrl('store.products', store) + '?category=' + categories[1].id}
                  className="group relative bg-[#0D0D0D] overflow-hidden rounded-none block col-span-1 md:col-span-5 h-[220px] md:h-[400px]"
                >
                  <div className="absolute inset-0">
                    <img
                      src={getImageUrl(categories[1].image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80`}
                      alt={categories[1].name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <h3 className="text-white text-2xl font-black tracking-tight uppercase mb-2">{categories[1].name}</h3>
                    <div className="w-12 h-0.5 bg-[#CC0000] mb-3"></div>
                    <p className="text-white/90 text-sm mb-4 leading-relaxed">
                      {categories[1].products_count ? `${categories[1].products_count} ${categoryContent.products_label || 'Products'}` : categoryContent.products_label || 'Products'}
                    </p>
                    <div className="flex items-center text-white text-[11px] font-bold tracking-[0.1em] uppercase group-hover:text-[#CC0000] transition-colors">
                      {categoryContent.explore_text || 'EXPLORE COLLECTION'}
                      <ChevronRight className="ml-1 w-4 h-4" strokeWidth={3} />
                    </div>
                  </div>
                </a>
              )}
            </div>

            {/* Bottom Row - Equal split (50-50), shorter height */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Card 3 - Left 50% */}
              {categories[2] && (
                <a
                  href={generateStoreUrl('store.products', store) + '?category=' + categories[2].id}
                  className="group relative bg-[#0D0D0D] overflow-hidden rounded-none block col-span-1 h-[220px] md:h-[320px]"
                >
                  <div className="absolute inset-0">
                    <img
                      src={getImageUrl(categories[2].image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80`}
                      alt={categories[2].name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <h3 className="text-white text-2xl font-black tracking-tight uppercase mb-2">{categories[2].name}</h3>
                    <div className="w-12 h-0.5 bg-[#CC0000] mb-3"></div>
                    <p className="text-white/90 text-sm mb-4 leading-relaxed">
                      {categories[2].products_count ? `${categories[2].products_count} ${categoryContent.products_label || 'Products'}` : categoryContent.products_label || 'Products'}
                    </p>
                    <div className="flex items-center text-white text-[11px] font-bold tracking-[0.1em] uppercase group-hover:text-[#CC0000] transition-colors">
                      {categoryContent.explore_text || 'EXPLORE COLLECTION'}
                      <ChevronRight className="ml-1 w-4 h-4" strokeWidth={3} />
                    </div>
                  </div>
                </a>
              )}

              {/* Card 4 - Right 50% */}
              {categories[3] && (
                <a
                  href={generateStoreUrl('store.products', store) + '?category=' + categories[3].id}
                  className="group relative bg-[#0D0D0D] overflow-hidden rounded-none block col-span-1 h-[220px] md:h-[320px]"
                >
                  <div className="absolute inset-0">
                    <img
                      src={getImageUrl(categories[3].image) || `https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600&q=80`}
                      alt={categories[3].name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  </div>
                  <div className="absolute bottom-6 left-6 right-6 z-10">
                    <h3 className="text-white text-2xl font-black tracking-tight uppercase mb-2">{categories[3].name}</h3>
                    <div className="w-12 h-0.5 bg-[#CC0000] mb-3"></div>
                    <p className="text-white/90 text-sm mb-4 leading-relaxed">
                      {categories[3].products_count ? `${categories[3].products_count} ${categoryContent.products_label || 'Products'}` : categoryContent.products_label || 'Products'}
                    </p>
                    <div className="flex items-center text-white text-[11px] font-bold tracking-[0.1em] uppercase group-hover:text-[#CC0000] transition-colors">
                      {categoryContent.explore_text || 'EXPLORE COLLECTION'}
                      <ChevronRight className="ml-1 w-4 h-4" strokeWidth={3} />
                    </div>
                  </div>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}