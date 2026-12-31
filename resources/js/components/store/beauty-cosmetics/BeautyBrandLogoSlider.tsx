import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';

interface BeautyBrandLogoSliderProps {
  content?: any;
}

export default function BeautyBrandLogoSlider({ content }: BeautyBrandLogoSliderProps) {
  const { props } = usePage();
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  const defaultLogos = [
    { image: '/storage/brands/beauty-brand1.png' },
    { image: '/storage/brands/beauty-brand2.png' },
    { image: '/storage/brands/beauty-brand3.png' },
    { image: '/storage/brands/beauty-brand4.png' },
    { image: '/storage/brands/beauty-brand5.png' },
    { image: '/storage/brands/beauty-brand6.png' }
  ];

  const defaultStats = [
    { number: '50K+', label: 'Happy Customers' },
    { number: '200+', label: 'Beauty Brands' },
    { number: '5K+', label: 'Products' },
    { number: '98%', label: 'Satisfaction Rate' }
  ];

  const logos = Array.isArray(content?.logos) && content.logos.length > 0 ? content.logos : defaultLogos;
  const stats = Array.isArray(content?.stats) && content.stats.length > 0 ? content.stats : defaultStats;
  const logoRail = [...logos, ...logos];

  return (
    <section className="bg-white py-24" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">
              {content?.title || 'Trusted Beauty Brands'}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-gray-500">
              {content?.description || 'Partnering with loved beauty labels selected for quality, care, and daily ritual essentials.'}
            </p>
          </div>
        </div>

        <div className="overflow-hidden py-3">
          <div className="beauty-brand-rail flex w-max items-center gap-16">
            {logoRail.map((logo: any, index: number) => (
              <div
                key={index}
                className="group flex h-20 w-40 shrink-0 items-center justify-center"
              >
                <img
                  src={getImageUrl(logo.image)}
                  alt={logo.name || `Beauty Brand ${(index % logos.length) + 1}`}
                  className="max-h-12 max-w-full object-contain opacity-60 transition-all duration-500 group-hover:opacity-100"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/140x70/fdf2f8/be185d?text=Brand+${(index % logos.length) + 1}`;
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 border-t border-[var(--primary-light)] pt-9">
          <div className="grid grid-cols-2 gap-y-8 md:grid-cols-4">
            {stats.map((stat: any, index: number) => (
              <div
                key={index}
                className="relative px-4 text-center"
              >
                {index > 0 && (
                  <span className={`absolute left-0 top-1/2 h-11 w-0.5 -translate-y-1/2 bg-[var(--primary-light)] ${index === 2 ? 'hidden md:block' : 'block'}`}></span>
                )}
                <div className="font-serif text-4xl leading-none text-[var(--primary)] md:text-5xl">{stat.number}</div>
                <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes beauty-brand-scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        .beauty-brand-rail {
          animation: beauty-brand-scroll 28s linear infinite;
        }

        .beauty-brand-rail:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
