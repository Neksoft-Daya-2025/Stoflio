import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureCategorySectionProps {
  categories?: any[];
  content?: any;
}

const FurnitureCategorySection: React.FC<FurnitureCategorySectionProps> = ({ categories = [], content }) => {
  const { props } = usePage();
  const store = props.store || {};
  
  return (
    <section className="py-16 lg:py-18 bg-[#2C2A28]">
      <div className="container mx-auto px-6 lg:px-12">
        {/* Header Section — Centered */}
        <div className="text-center mb-10 lg:mb-16">
          <h2 className="text-4xl lg:text-5xl xl:text-6xl font-serif text-[#F5F2EC] leading-[1.1] mb-5">
            {content?.title || 'Shop by Room'}
          </h2>
          <p className="text-lg text-[#F5F2EC]/60 font-light leading-relaxed max-w-2xl mx-auto">
            {content?.description || 'Find the perfect wooden furniture pieces for every space in your home.'}
          </p>
        </div>

        {/* Categories Grid - Arched Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-10">
          {categories.length > 0 ? categories.map((category, index) => (
            <Link
              key={category.id}
              href={category.href}
              className="group flex flex-col"
            >
              <div className="w-full aspect-[3/4] rounded-t-[150px] rounded-b-3xl overflow-hidden relative mb-6 border border-transparent group-hover:border-[#9A7E64]/30 transition-colors duration-500">
                <div className="absolute inset-0 bg-[#9A7E64]/5 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
                <img
                  src={getImageUrl(category.image) || `/storage/categories/${category.name.toLowerCase().replace(' ', '-')}.jpg`}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/400x500/3B3936/F5F2EC?text=${encodeURIComponent(category.name)}`;
                  }}
                />
              </div>
              
              <div className="px-4 text-center">
                <h3 className="text-xl font-serif text-[#F5F2EC] group-hover:text-[#9A7E64] transition-colors duration-500 mb-2">
                  {category.name}
                </h3>
                <span className="text-xs font-light text-[#F5F2EC]/40 tracking-wide">
                  {content?.explore_text || 'Explore Collection'}
                </span>
              </div>
            </Link>
          )) : (
            [
              { name: 'Living Room', image: '/storage/categories/living-room.jpg' },
              { name: 'Bedroom', image: '/storage/categories/bedroom.jpg' },
              { name: 'Dining Room', image: '/storage/categories/dining-room.jpg' },
              { name: 'Office', image: '/storage/categories/office.jpg' }
            ].map((category, index) => (
              <div
                key={index}
                className="group flex flex-col cursor-pointer"
              >
                <div className="w-full aspect-[3/4] rounded-t-[150px] rounded-b-3xl overflow-hidden relative mb-6 border border-transparent group-hover:border-[#9A7E64]/30 transition-colors duration-500">
                  <div className="absolute inset-0 bg-[#9A7E64]/5 group-hover:bg-transparent transition-colors duration-500 z-10"></div>
                  <img
                    src={getImageUrl(category.image) || category.image}
                    alt={category.name}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/400x500/3B3936/F5F2EC?text=${encodeURIComponent(category.name)}`;
                    }}
                  />
                </div>
                
                <div className="px-4 text-center">
                  <h3 className="text-xl font-serif text-[#F5F2EC] group-hover:text-[#9A7E64] transition-colors duration-500 mb-2">
                    {category.name}
                  </h3>
                  <span className="text-xs font-light text-[#F5F2EC]/40 tracking-wide">
                    {content?.explore_text || 'Explore Collection'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* View All Button — Centered below grid */}
        <div className="mt-12 text-center">
          <a
            href={generateStoreUrl('store.products', store)}
            className="inline-flex px-10 py-4 border border-[#9A7E64] text-[#F5F2EC] text-sm font-medium rounded-full hover:bg-[#9A7E64] transition-colors duration-500"
          >
            {content?.view_all_text || 'View All Categories'}
          </a>
        </div>
      </div>
    </section>
  );
};

export default FurnitureCategorySection;