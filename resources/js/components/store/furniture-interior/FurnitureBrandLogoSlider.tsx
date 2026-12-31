import React from 'react';
import { getImageUrl } from '@/utils/image-helper';

interface FurnitureBrandLogoSliderProps {
  content?: any;
}

function FurnitureBrandLogoSlider({ content }: FurnitureBrandLogoSliderProps) {
  const logos = content?.logos || [
    { image: '/storage/media/71/brand-logo-furniture-interior-1.png' },
    { image: '/storage/media/72/brand-logo-furniture-interior-2.png' },
    { image: '/storage/media/73/brand-logo-furniture-interior-3.png' },
    { image: '/storage/media/74/brand-logo-furniture-interior-4.png' },
    { image: '/storage/media/75/brand-logo-furniture-interior-5.png' },
    { image: '/storage/media/76/brand-logo-furniture-interior-6.png' }
  ];

  // Duplicate logos for seamless infinite scroll
  const duplicatedLogos = [...logos, ...logos];

  return (
    <section className="py-16 lg:py-20 bg-[#F5F2EC]">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Header — Centered */}
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-serif text-[#2C2A28] leading-[1.1] mb-4">
            {content?.title || 'Trusted by Premium Brands'}
          </h2>
          <p className="text-[#2C2A28]/60 font-light leading-relaxed max-w-2xl mx-auto">
            {content?.description || 'We partner with the world\'s leading furniture manufacturers and designers to bring you exceptional quality and craftsmanship.'}
          </p>
        </div>

        {/* Logo Slider */}
        <div className="relative mb-20 overflow-hidden w-full">
          <div className="flex animate-scroll items-center gap-12 md:gap-16 lg:gap-24 w-max pl-12 md:pl-16 lg:pl-24">
            {duplicatedLogos.map((logo, index) => (
              <div
                key={index}
                className="flex-shrink-0 w-28 md:w-36 lg:w-40 h-16 md:h-20 lg:h-24 flex items-center justify-center grayscale hover:grayscale-0 transition-all duration-500 opacity-50 hover:opacity-100"
              >
                <img
                  src={getImageUrl(logo.image)}
                  alt={logo.name || `Brand ${index + 1}`}
                  className="max-w-full max-h-full object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/160x80/f5f2ec/2c2a28?text=Brand+${(index % logos.length) + 1}`;
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12 pt-16 border-t border-[#2C2A28]/10">
          {(content?.stats || [
            { number: '50+', label: 'Premium Brands' },
            { number: '25+', label: 'Years Experience' },
            { number: '10K+', label: 'Happy Customers' },
            { number: '99%', label: 'Satisfaction Rate' }
          ]).map((stat: any, index: number) => (
            <div key={index} className="text-center group">
              <div className="text-4xl lg:text-5xl font-serif text-[#2C2A28] mb-3 group-hover:text-[#9A7E64] transition-colors duration-500">
                {stat.number}
              </div>
              <p className="text-[#2C2A28]/60 text-sm font-medium tracking-wide">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

      </div>

      <style jsx>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .animate-scroll {
          animation: scroll 30s linear infinite;
        }
        
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}

export default FurnitureBrandLogoSlider;