import React, { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BeautyHeroSectionProps {
  content?: any;
}

export default function BeautyHeroSection({ content }: BeautyHeroSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const [isVisible, setIsVisible] = useState(false);
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative w-full bg-white overflow-hidden py-16 lg:py-28" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          {/* Left Content Area */}
          <div className="w-full lg:w-1/2 flex flex-col items-start z-10">
            <span className={`inline-block px-4 py-1.5 bg-[var(--primary-light)] text-[var(--primary)] font-semibold text-sm mb-6 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
              {content?.badge_text || 'Premium Cosmetics'}
            </span>
            
            <h1 className={`text-5xl md:text-6xl lg:text-[5rem] font-serif tracking-tight text-gray-900 leading-[1.05] mb-6 transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
              {content?.title || 'Pure. Clean. Beautiful.'}
            </h1>
            
            <p className={`text-lg lg:text-xl text-gray-500 max-w-md leading-relaxed mb-10 transition-all duration-1000 delay-500 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-8'}`}>
              {content?.subtitle || 'Elevate your daily routine with our clinically proven, cruelty-free beauty essentials.'}
            </p>
            
            <div className={`flex flex-col sm:flex-row gap-4 w-full sm:w-auto transition-all duration-1000 delay-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <a 
                href={content?.button_link ? `${props.baseUrl || ''}${content.button_link}` : generateStoreUrl('store.products', store)}
                className="rounded-lg bg-[var(--primary)] px-8 py-4 text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 hover:opacity-90"
              >
                {content?.button_text || 'Shop The Collection'}
              </a>
              <a 
                href={content?.secondary_button_link ? `${props.baseUrl || ''}${content.secondary_button_link}` : '/about'}
                className="bg-white border-2 border-[var(--primary)] text-[var(--primary)] px-8 py-4 text-sm font-bold tracking-widest uppercase hover:bg-[var(--primary-light)] transition-colors duration-300 rounded-lg inline-flex items-center"
              >
                {content?.secondary_button_text || 'Our Story'}
              </a>
            </div>

          </div>

          {/* Right Image Collage */}
          <div className="w-full lg:w-1/2 relative h-[500px] lg:h-[700px] flex items-center justify-center">
            {/* Main large image */}
            <div className={`absolute right-0 top-0 w-4/5 h-[90%] bg-[var(--primary-light)] overflow-hidden shadow-2xl rounded-2xl transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
              <img 
                src={content?.image ? getImageUrl(content.image) : 'https://placehold.co/800x1000/fdf2f8/db2777?text=Beauty+Main'}
                alt="Main Beauty Image" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/800x1000/fdf2f8/db2777?text=Beauty+Main';
                }}
              />
            </div>
            
            {/* Overlapping secondary image */}
            <div className={`absolute left-0 bottom-0 w-2/5 aspect-square bg-white p-3 shadow-xl rounded-2xl transition-all duration-1000 delay-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
              <div className="w-full h-full bg-[var(--primary-light)] overflow-hidden rounded-xl">
                <img 
                  src={content?.secondary_image ? getImageUrl(content.secondary_image) : 'https://placehold.co/400x400/fce7f3/db2777?text=Texture'}
                  alt="Secondary Beauty Image" 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/400x400/fce7f3/db2777?text=Texture';
                  }}
                />
              </div>
            </div>
            
            {/* Decorative Element */}
            <div className="absolute top-12 left-12 w-24 h-24 border border-[var(--primary)] rounded-full -z-10 opacity-30"></div>
            <div className="absolute bottom-24 right-12 w-16 h-16 bg-[var(--primary-light)] rounded-full -z-10"></div>
          </div>
          
        </div>
      </div>
    </section>
  );
}
