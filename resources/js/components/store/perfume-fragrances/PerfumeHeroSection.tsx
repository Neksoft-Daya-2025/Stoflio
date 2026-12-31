import React, { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface PerfumeHeroSectionProps {
  content?: any;
}

export default function PerfumeHeroSection({ content }: PerfumeHeroSectionProps) {
  const { props } = usePage();
  const storeContent = (props as any).storeContent;
  const baseUrl = (props as any).base_url;

  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  return (
    <section 
      className="relative min-h-[90vh] bg-[#F5EDE6] flex items-center overflow-hidden py-20 lg:py-0"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
          
          {/* ─── LEFT: Text Content ─── */}
          <div className="w-full lg:w-[45%] flex flex-col items-start text-left z-10">
            
            {/* Badge */}
            <div className={`transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <div
                className="inline-block border px-5 py-2 mb-8 rounded-sm text-[11px] font-bold tracking-[0.15em] uppercase border-[var(--primary)] text-[var(--primary)]"
              >
                {content?.badge_text || 'Signature Collection 2024'}
              </div>
            </div>

            {/* Title */}
            <div className={`transition-all duration-1000 delay-100 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <h1
                className="text-5xl md:text-6xl lg:text-[5.5rem] font-serif leading-[1.1] mb-6 text-[var(--primary)]"
              >
                {content?.title || (
                  <>
                    Discover Your <br /> Signature Scent
                  </>
                )}
              </h1>
            </div>

            {/* Decorative Line */}
            <div className={`transition-all duration-1000 delay-200 ease-out ${isVisible ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'} origin-left mb-8`}>
              <div className="w-16 h-[2px] bg-[var(--primary)]"></div>
            </div>

            {/* Subtitle */}
            <div className={`transition-all duration-1000 delay-300 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <p className="text-lg text-gray-600 font-light leading-relaxed max-w-lg mb-10">
                {content?.subtitle || 'Immerse yourself in our curated collection of luxury fragrances, where each bottle tells a unique story of elegance, passion, and timeless sophistication.'}
              </p>
            </div>

            {/* Buttons */}
            <div className={`flex flex-wrap gap-5 transition-all duration-1000 delay-500 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {/* Primary Button */}
              <a
                href={content?.button_link ? `${baseUrl}${content.button_link}` : '#'}
                className="px-8 py-4 rounded-sm font-bold text-[11px] tracking-[0.15em] uppercase border transition-all duration-500 bg-[var(--primary)] text-white border-[var(--primary)] hover:bg-transparent hover:text-[var(--primary)]"
              >
                {content?.button_text || 'Explore Fragrances'}
              </a>

              {/* Secondary Button */}
              <a
                href={content?.secondary_button_link ? `${baseUrl}${content.secondary_button_link}` : '#'}
                className="px-8 py-4 rounded-sm font-bold text-[11px] tracking-[0.15em] uppercase border transition-all duration-500 bg-transparent text-[var(--primary)] border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
              >
                {content?.secondary_button_text || 'Fragrance Guide'}
              </a>
            </div>
          </div>

          {/* ─── RIGHT: Image + Terracotta Accent Block ─── */}
          {/*
            Layout: image wrapper = relative parent.
            Block is absolute inside the OUTER right column div.
            Block left = 62% of image width from left → 38% of image overlaps.
            We use the image wrapper as anchor, then the block is outside it.
          */}
          <div className="w-full lg:w-[55%] relative flex items-center justify-center">

            {/* Image wrapper — constrains the portrait */}
            <div className="relative w-full max-w-[580px]">

              {/* Terracotta block:
                  - starts at ~60% of image width from left (so 40% of image is to the left of block start — wait we want 75% of block behind image)
                  - Let image width = 480px.
                  - We want 75% of block behind image, 25% outside right.
                  - If block = 160px wide: 120px behind (=75%), 40px outside (=25%)
                  - Block left edge at: 480 - 120 = 360px = 75% of 480px
                  - Block right edge at: 360 + 160 = 520px → so right = -(520-480) = -40px
                  - Top/bottom: stick out ~20px each
              */}
              <div
                className={`absolute -top-5 -bottom-5 left-[75%] -right-10 z-0 rounded-sm transition-all duration-[1.5s] ease-out bg-[var(--primary)] ${isVisible ? 'opacity-100' : 'opacity-0'}`}
              />

              {/* Portrait Image — z-10, above the block */}
              <div
                className={`relative z-10 w-full aspect-[4/5] overflow-hidden rounded-sm shadow-2xl transition-all duration-[1.2s] ease-out ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
              >
                <img
                  src={getImageUrl(content?.image || '/storage/media/28/home-banner-perfume-fragrances.png')}
                  alt="Signature Fragrance"
                  className="w-full h-full object-cover transition-transform duration-[3s] hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/800x1000/1a1a1a/F5EDE6?text=Fragrance';
                  }}
                />
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}