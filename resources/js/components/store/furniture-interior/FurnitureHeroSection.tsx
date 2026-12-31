import React, { useState, useEffect } from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FurnitureHeroSectionProps {
  content?: any;
}

const FurnitureHeroSection: React.FC<FurnitureHeroSectionProps> = ({ content = {} }) => {
  const { props } = usePage();
  const store = props.store;
  const baseUrl = props.base_url;
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="bg-[#F5F2EC] min-h-[80vh] flex items-center relative overflow-hidden">
      
      {/* Decorative Background Ambient Shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-[#9A7E64]/5 blur-3xl"></div>
        <div className="absolute top-[60%] -right-[10%] w-[40%] h-[60%] rounded-full bg-[#9A7E64]/10 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-8 lg:px-12 relative z-10 py-12 lg:py-0">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          
          {/* Left Content (Text & Actions) */}
          <div className="w-full lg:w-1/2 flex flex-col justify-center">
            
            {/* Pill Badge */}
            <div className={`inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-[#2C2A28]/5 border border-[#2C2A28]/10 mb-8 w-fit transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div className="w-2 h-2 rounded-full bg-[#9A7E64]"></div>
              <span className="text-[#2C2A28] text-xs font-semibold">
                {content?.badge_text || 'Premium Collection'}
              </span>
            </div>
            
            <h1 className={`text-5xl sm:text-6xl lg:text-7xl font-serif text-[#2C2A28] leading-[1.1] mb-6 transition-all duration-1000 delay-200 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {content?.title || 'Artisan Crafted Furniture.'}
            </h1>
            
            <p className={`text-lg text-[#2C2A28]/70 leading-relaxed mb-10 font-light max-w-lg transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {content?.subtitle || 'Elevate your living space with thoughtfully designed pieces that blend timeless aesthetics with unparalleled comfort.'}
            </p>

            {/* Pill Buttons */}
            <div className={`flex flex-col sm:flex-row gap-5 transition-all duration-1000 delay-400 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <a 
                href={content?.button_link ? `${baseUrl}${content.button_link}` : generateStoreUrl('store.products', store)}
                className="px-10 py-4 bg-[#2C2A28] text-[#F5F2EC] text-sm font-medium rounded-full hover:bg-[#9A7E64] transition-colors duration-500 text-center"
              >
                {content?.button_text || 'Explore Collection'}
              </a>
              <a 
                href={content?.secondary_button_link ? `${baseUrl}${content.secondary_button_link}` : '#'}
                className="px-10 py-4 bg-white text-[#2C2A28] border border-transparent text-sm font-medium rounded-full hover:bg-[#9A7E64] hover:text-white transition-colors duration-500 text-center flex items-center justify-center gap-3"
              >
                <span>{content?.secondary_button_text || 'View Catalog'}</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>
            
            {/* Stats */}
            <div className={`mt-16 flex flex-wrap gap-8 sm:gap-12 transition-all duration-1000 delay-500 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {(content?.stats || [
                { number: '4.9★', label: 'Rating' },
                { number: '25+', label: 'Years' }
              ]).map((stat: any, index: number) => (
                <div key={index} className="border-l-2 border-[#9A7E64] pl-5">
                  <div className="text-3xl font-serif text-[#2C2A28] leading-none mb-2">{stat.number}</div>
                  <div className="text-xs font-medium text-[#2C2A28]/70 tracking-wide">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Content - Arched Image */}
          <div className={`w-full lg:w-1/2 relative flex justify-center lg:justify-end transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            
            {/* The Arch Container */}
            <div className="relative w-full max-w-[560px] aspect-[4/5] rounded-t-[300px] rounded-b-[40px] overflow-hidden shadow-2xl border-8 border-white bg-white z-10">
              <img 
                src={getImageUrl(content?.image || '/storage/media/70/home-banner-furniture-interior.png')}
                alt="Furniture Collection"
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/800x1000/E8E3DD/2C2A28?text=Furniture+Collection';
                }}
              />
              
              {/* Floating Glass Pill over Image */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md rounded-full p-3 pl-6 shadow-lg flex items-center justify-between cursor-pointer group hover:bg-[#9A7E64] transition-colors duration-500">
                <div>
                  <p className="text-[11px] font-semibold text-[#9A7E64] mb-0.5 group-hover:text-[#F5F2EC] transition-colors duration-500">
                    {content?.floating_badge_text || 'New Arrival'}
                  </p>
                  <p className="text-[#2C2A28] font-serif text-sm group-hover:text-white transition-colors duration-500">
                    {content?.floating_badge_subtext || 'Discover Collection'}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#2C2A28] group-hover:bg-[#2C2A28] flex items-center justify-center text-white transition-colors duration-500 shadow-md">
                  <svg className="w-4 h-4 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
              </div>
            </div>
            
            {/* Decorative ambient wireframes around arch */}
            <div className="absolute top-10 right-0 lg:-right-6 w-32 h-32 rounded-full border border-[#9A7E64]/30 z-0"></div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default FurnitureHeroSection;