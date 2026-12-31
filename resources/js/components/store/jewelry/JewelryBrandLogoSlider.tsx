import React from 'react';
import { getImageUrl } from '@/utils/image-helper';

interface JewelryBrandLogoSliderProps {
  content?: any;
}

export default function JewelryBrandLogoSlider({ content }: JewelryBrandLogoSliderProps) {
  const logos = Array.isArray(content?.logos) && content.logos.length > 0 ? content.logos : [
    { image: '/storage/media/22/brand-logo-jewelry-1.png' },
    { image: '/storage/media/23/brand-logo-jewelry-2.png' },
    { image: '/storage/media/24/brand-logo-jewelry-3.png' },
    { image: '/storage/media/25/brand-logo-jewelry-4.png' }
  ];
  const logoRail = [...logos, ...logos];

  return (
    <section className="bg-[#EAE0CB] py-24">
      <div className="container mx-auto px-4 lg:px-12">
        <div className="mx-auto mb-14 max-w-3xl text-center">
          <h2 className="mb-4 font-serif text-4xl text-[#0D3830] lg:text-5xl">
            {content?.title || 'Prestigious Partners'}
          </h2>
          <p className="text-lg font-light leading-relaxed text-[#0D3830]/80">
            {content?.description || 'Collaborating with the world\'s finest jewelry houses and luxury brands.'}
          </p>
        </div>

        <div className="relative overflow-hidden border-y border-[#0D3830]/20 py-8">
          <div className="jewelry-brand-rail flex w-max items-center gap-16">
            {logoRail.map((logo: any, index: number) => {
              const brandName = logo.name || `Partner Brand ${index + 1}`;
              const logoContent = (
                <div className="group flex h-24 w-44 shrink-0 items-center justify-center">
                  <img
                    src={getImageUrl(logo.image)}
                    alt={brandName}
                    className="max-h-14 max-w-full object-contain opacity-60 grayscale transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/220x90/EAE0CB/0D3830?text=${encodeURIComponent(brandName)}`;
                    }}
                  />
                </div>
              );

              if (logo.url) {
                return (
                  <a key={`${brandName}-${index}`} href={logo.url} className="block" title={brandName}>
                    {logoContent}
                  </a>
                );
              }

              return <div key={`${brandName}-${index}`}>{logoContent}</div>;
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes jewelry-brand-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        .jewelry-brand-rail {
          animation: jewelry-brand-scroll 30s linear infinite;
        }

        .jewelry-brand-rail:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
