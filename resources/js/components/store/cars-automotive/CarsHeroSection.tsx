import React from 'react';
import { Zap, ShieldCheck, Wrench, ChevronRight } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '../../../utils/image-helper';

interface HeroContent {
  badge_text?: string;
  title?: string;
  subtitle?: string;
  button_text?: string;
  button_link?: string;
  secondary_button_text?: string;
  secondary_button_link?: string;
  image?: string;
  info_boxes?: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
}

interface CarsHeroSectionProps {
  content?: HeroContent;
}

const iconMap = {
  zap: Zap,
  'shield-check': ShieldCheck,
  wrench: Wrench,
};

export default function CarsHeroSection({ content }: CarsHeroSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const baseUrl = props.base_url;
  const storeContent = props.storeContent;
  const heroContent = content || {};

  const infoBoxes = heroContent.info_boxes || [
    { icon: 'zap', title: 'Performance Boost', description: 'High-quality performance parts' },
    { icon: 'shield-check', title: 'Warranty Protected', description: '2-year comprehensive warranty' },
    { icon: 'wrench', title: 'Expert Installation', description: 'Professional installation service' }
  ];

  return (
    <section className="relative bg-white font-sans overflow-hidden flex flex-col">
      {/* Top Info Bar (Dark Navy/Black Strip) */}
      <div className="bg-[#141824] border-b border-[#141824] hidden md:block z-30 relative">
        <div className="container mx-auto px-4 py-3.5">
          <div className="flex justify-center md:justify-between items-center max-w-7xl mx-auto gap-4 flex-wrap">
            {infoBoxes.map((box, index) => {
              const IconComponent = iconMap[box.icon as keyof typeof iconMap] || Zap;
              return (
                <div key={index} className="flex items-center space-x-3">
                  <IconComponent className="w-5 h-5 text-white" strokeWidth={1.5} />
                  <div className="flex flex-col">
                    <span className="text-white font-bold text-sm leading-tight tracking-wide">{box.title}</span>
                    <span className="text-gray-400 text-xs leading-tight mt-0.5">{box.description}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Hero Area */}
      <div className="relative flex flex-col lg:flex-row min-h-[600px] lg:min-h-[70vh] bg-white">
        
        {/* Subtle Diagonal Striped Pattern (Top Left) */}
        <div 
          className="absolute top-0 left-0 w-[60%] h-[300px] opacity-30 pointer-events-none z-0" 
          style={{ backgroundImage: 'repeating-linear-gradient(-45deg, #e5e7eb, #e5e7eb 2px, transparent 2px, transparent 24px)' }}
        ></div>

        {/* Left Content Area (White background) */}
        <div className="w-full lg:w-1/2 flex items-center z-20 bg-transparent relative">
          <div className="container mx-auto px-4 lg:pl-16 xl:pl-24 py-16 lg:py-0">
            <div className="max-w-xl">
              
              {/* Badge */}
              {heroContent.badge_text && (
                <div className="inline-block mb-4 px-3 py-1 bg-[#F4F5F7] text-[#CC0000] text-xs font-bold tracking-[0.1em] uppercase rounded-none">
                  {heroContent.badge_text}
                </div>
              )}

              {/* Title */}
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-[#111827] uppercase leading-[1.05] mb-6">
                {heroContent.title || 'Drive Your Passion'}
              </h1>

              {/* Subtitle */}
              <p className="text-lg md:text-xl text-gray-600 max-w-lg mb-10 leading-relaxed">
                {heroContent.subtitle || 'Explore top-quality performance parts and accessories designed to boost power, style, and reliability.'}
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href={heroContent.button_link ? `${baseUrl}${heroContent.button_link}` : '#'}
                  className="inline-flex items-center justify-center px-8 py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group"
                >
                  {heroContent.button_text || 'Shop Performance Parts'}
                  <ChevronRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                </a>
                <a
                  href={heroContent.secondary_button_link ? `${baseUrl}${heroContent.secondary_button_link}` : '#'}
                  className="inline-flex items-center justify-center px-8 py-4 bg-white border border-[#111827] text-[#111827] hover:bg-[#111827] hover:text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none"
                >
                  {heroContent.secondary_button_text || 'Browse Categories'}
                </a>
              </div>

            </div>
          </div>
        </div>

        {/* Right Image Area with Custom Polygon Shapes */}
        <div className="w-full relative lg:absolute lg:top-0 lg:right-0 lg:bottom-0 lg:w-[55%] z-10 min-h-[400px]">
           
           {/* Big Red Diagonal Background Shape (visible on desktop) */}
           <div 
              className="hidden lg:block absolute inset-y-0 right-0 left-12 bg-[#CC0000] z-10" 
              style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 100%, 0% 100%)' }}
           ></div>
           
           {/* Actual Image Container */}
           <div 
              className="absolute inset-0 z-20 lg:overflow-hidden" 
              style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
           >
              {/* Applying the angle to the image container specifically on large screens */}
              <div className="w-full h-full lg:[clip-path:polygon(25%_0,100%_0,100%_100%,10%_100%)] relative">
                <div 
                  className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                  style={{
                    backgroundImage: `url(${heroContent.image ? getImageUrl(heroContent.image) : 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80'})`
                  }}
                >
                  {/* Subtle dark overlay for mobile readability */}
                  <div className="absolute inset-0 bg-black/20 lg:hidden"></div>
                </div>
              </div>
           </div>
           
        </div>
        
      </div>
    </section>
  );
}