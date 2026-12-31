import React from 'react';
import { getImageUrl } from '@/utils/image-helper';

interface WatchesBrandLogoSliderProps {
  content?: any;
}

export default function WatchesBrandLogoSlider({ content }: WatchesBrandLogoSliderProps) {
  const logos = Array.isArray(content?.logos) && content.logos.length > 0 ? content.logos : [
    { image: '/storage/media/62/brand-logo-watches-1.png' },
    { image: '/storage/media/63/brand-logo-watches-2.png' },
    { image: '/storage/media/64/brand-logo-watches-3.png' },
    { image: '/storage/media/65/brand-logo-watches-4.png' },
    { image: '/storage/media/66/brand-logo-watches-5.png' },
    { image: '/storage/media/67/brand-logo-watches-6.png' }
  ];

  if (!logos || logos.length === 0) {
    return null;
  }

  const hasSlider = logos.length > 6;
  const sliderLogos = hasSlider ? [...logos, ...logos] : logos;

  return (
    <section className="relative overflow-hidden bg-[#F0F4F8] py-24">
      <div className="container mx-auto px-4 sm:px-8 lg:px-12">
        <div className="mb-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-4">
              <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C39F6F]">
                {content?.badge_text || 'Authorized Partners'}
              </span>
            </div>
            <h2 className="font-serif text-4xl tracking-tight text-[#0A192F] md:text-5xl">
              {content?.title || 'Trusted Watch Houses'}
            </h2>
          </div>
        </div>

        {hasSlider ? (
          <div className="relative overflow-hidden py-5">
            <div className="flex animate-[watchesLogoMarquee_34s_linear_infinite] items-center">
              {sliderLogos.map((logo: any, index: number) => (
                <div
                  key={`${logo.image || 'logo'}-${index}`}
                  className="group mx-3 flex min-w-[190px] items-center justify-center rounded-sm border border-[#CAD5E2] bg-white px-7 py-8 shadow-[0_10px_28px_rgba(10,25,47,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0A192F] hover:bg-[#0A192F] hover:shadow-[0_18px_36px_rgba(10,25,47,0.12)]"
                >
                  <img
                    src={logo.image ? getImageUrl(logo.image) : `https://placehold.co/220x90/F0F4F8/0A192F?text=Brand+${(index % logos.length) + 1}`}
                    alt={logo.alt || logo.name || `Brand ${(index % logos.length) + 1}`}
                    className="max-h-12 w-auto opacity-55 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-hover:brightness-0 group-hover:invert"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/220x90/F0F4F8/0A192F?text=Brand+${(index % logos.length) + 1}`;
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {logos.map((logo: any, index: number) => (
              <div
                key={`${logo.image || 'logo'}-${index}`}
                className="group flex min-h-[126px] items-center justify-center rounded-sm border border-[#CAD5E2] bg-white px-6 shadow-[0_10px_28px_rgba(10,25,47,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#0A192F] hover:bg-[#0A192F] hover:shadow-[0_18px_36px_rgba(10,25,47,0.12)]"
              >
                <img
                  src={logo.image ? getImageUrl(logo.image) : `https://placehold.co/220x90/F0F4F8/0A192F?text=Brand+${index + 1}`}
                  alt={logo.alt || logo.name || `Brand ${index + 1}`}
                  className="max-h-12 w-auto opacity-55 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 group-hover:brightness-0 group-hover:invert"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/220x90/F0F4F8/0A192F?text=Brand+${index + 1}`;
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {hasSlider && (
        <style>{`
          @keyframes watchesLogoMarquee {
            from { transform: translateX(0); }
            to { transform: translateX(-50%); }
          }
        `}</style>
      )}
    </section>
  );
}
