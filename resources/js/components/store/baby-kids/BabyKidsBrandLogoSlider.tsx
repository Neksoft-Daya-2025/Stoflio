import React from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface BabyKidsBrandLogoSliderProps {
  content?: any;
  storeContent?: any;
}

export default function BabyKidsBrandLogoSlider({ content, storeContent }: BabyKidsBrandLogoSliderProps) {
  const { props } = usePage();
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  const logos = Array.isArray(content?.logos) ? content.logos : [
    { image: '/storage/media/53/brand-logo-baby-kids-1.png' },
    { image: '/storage/media/54/brand-logo-baby-kids-2.png' },
    { image: '/storage/media/55/brand-logo-baby-kids-3.png' },
    { image: '/storage/media/56/brand-logo-baby-kids-4.png' },
    { image: '/storage/media/57/brand-logo-baby-kids-5.png' },
    { image: '/storage/media/58/brand-logo-baby-kids-6.png' }
  ];

  const stats = Array.isArray(content?.stats) ? content.stats : [
    { number: '50K+', label: 'Happy Families' },
    { number: '100K+', label: 'Products Sold' },
    { number: '99%', label: 'Parent Satisfaction' },
    { number: '24/7', label: 'Customer Support' }
  ];

  const scrollingLogos = [...logos, ...logos, ...logos, ...logos];

  return (
    <section
      className="py-20 lg:py-28 bg-[var(--primary)] relative overflow-hidden"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-[1400px] relative z-10">
        
        <div className="text-center max-w-3xl mx-auto mb-16 lg:mb-20">
          <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-white leading-[1.15] tracking-tight mb-6">
            {content?.title || 'Trusted by parents everywhere'}
          </h2>
          <p className="text-lg text-[#EAE4F2] leading-relaxed font-medium">
            {content?.description || 'Join our growing community of parents who choose quality and comfort for their little ones.'}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8 mb-20 lg:mb-24">
          {stats.map((stat: any, index: number) => (
            <div 
              key={index} 
              className="bg-white rounded-2xl p-8 sm:p-10 text-center hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
            >
               <div className="text-4xl lg:text-5xl font-black text-[var(--primary)] mb-3 tracking-tight">
                 {stat.number}
               </div>
               <div className="text-base font-bold text-[#342A45] capitalize">
                 {stat.label}
               </div>
            </div>
          ))}
        </div>

        <div className="border-t border-[#EAE4F2]/20 pt-10 lg:pt-14">
          <h3 className="text-center text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-white leading-[1.15] tracking-tight mb-6">
            {content?.brands_title || 'Featured brands we love'}
          </h3>
          
          <div className="relative overflow-hidden w-full">
             <div className="baby-kids-brand-rail flex w-max items-center space-x-6 lg:space-x-10 py-2">
               {scrollingLogos.map((logo, index) => (
                 <div 
                   key={index} 
                   className="flex-shrink-0 w-32 h-20 sm:w-40 sm:h-24 bg-white rounded-2xl flex items-center justify-center p-4 shadow-sm hover:shadow-md transition-all duration-300"
                 >
                   <img 
                     src={logo.image ? getImageUrl(logo.image) : `https://placehold.co/160x96/f8fafc/64748b?text=Brand+${(index % logos.length) + 1}`} 
                     alt={`Brand ${(index % logos.length) + 1}`}
                     className="max-w-full max-h-full object-contain filter grayscale hover:grayscale-0 opacity-70 hover:opacity-100 transition-all duration-300" 
                     onError={(e) => {
                       (e.target as HTMLImageElement).src = `https://placehold.co/160x96/f8fafc/64748b?text=Brand+${(index % logos.length) + 1}`;
                     }}
                   />
                 </div>
               ))}
             </div>
          </div>
        </div>

      </div>

      <style>{`
        @keyframes baby-kids-brand-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .baby-kids-brand-rail {
          animation: baby-kids-brand-scroll 35s linear infinite;
        }
        .baby-kids-brand-rail:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
