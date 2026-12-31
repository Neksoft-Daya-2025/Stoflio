import React, { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface WatchesHeroSectionProps {
  content?: any;
}

export default function WatchesHeroSection({ content }: WatchesHeroSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const baseUrl = props.base_url;
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <section className="relative flex min-h-[auto] items-center overflow-hidden bg-[#F0F4F8] md:min-h-[85vh]">

      {/* Strict Solid Color Background Block (No Gradients) */}
      <div className="pointer-events-none absolute right-0 top-0 hidden h-full w-[45%] bg-[#0A192F] md:block"></div>

      <div className="container relative z-10 mx-auto px-4 py-14 sm:px-8 md:py-20 lg:px-12">
        <div className="flex flex-col items-center justify-between gap-10 md:flex-row md:gap-12">

          {/* Left Content Column */}
          <div className="flex w-full flex-col justify-center pr-0 md:w-1/2 md:pr-12">

            {/* Solid Color Accent Badge */}
            <div className={`mb-8 flex items-center gap-4 transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className="h-[2px] w-10 bg-[#C39F6F] sm:w-12"></div>
              <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#C39F6F] sm:text-[11px] sm:tracking-[0.3em]">
                {content?.badge_text || 'Exquisite Horology'}
              </span>
            </div>

            {/* Elegant Solid Typography */}
            <h1 className={`mb-5 font-serif text-4xl leading-[1.08] tracking-tight text-[#0A192F] transition-all delay-300 duration-1000 sm:text-6xl lg:text-[5rem] ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {content?.title || 'The Art of Time.'}
            </h1>

            {/* Subtitle */}
            <p className={`mb-9 max-w-md text-sm font-light leading-7 text-[#475569] transition-all delay-500 duration-1000 sm:text-base md:mb-12 md:text-lg ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              {content?.subtitle || 'Engineered with absolute precision. A true masterpiece of mechanical perfection, designed for eternity.'}
            </p>

            {/* Strict Solid E-commerce Buttons */}
            <div className={`flex flex-col sm:flex-row gap-4 transition-all duration-1000 delay-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <a
                href={content?.button_link ? `${baseUrl}${content.button_link}` : '#'}
                className="rounded-sm bg-[#0A192F] px-8 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-[#C39F6F] sm:px-10 sm:py-5"
              >
                {content?.button_text || 'Shop Collection'}
              </a>
              <a
                href={content?.secondary_button_link ? `${baseUrl}${content.secondary_button_link}` : '#'}
                className="rounded-sm border-2 border-[#0A192F] bg-transparent px-8 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-[#0A192F] transition-colors duration-300 hover:border-[#C39F6F] hover:text-[#C39F6F] sm:px-10 sm:py-5"
              >
                {content?.secondary_button_text || 'Read Specifications'}
              </a>
            </div>

            {/* Solid E-Commerce Trust Grid */}
            <div className={`mt-10 grid grid-cols-2 gap-5 border-t border-[#CBD5E1] pt-7 transition-all delay-1000 duration-1000 md:mt-16 md:gap-8 md:pt-8 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
              <div>
                <span className="mb-1 block font-serif text-xl text-[#0A192F] md:text-2xl">{content?.trust_stat1_value || 'Authentic'}</span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#64748B] sm:text-[10px]">{content?.trust_stat1_label || '100% Certified'}</span>
              </div>
              <div>
                <span className="mb-1 block font-serif text-xl text-[#0A192F] md:text-2xl">{content?.trust_stat2_value || '5 Years'}</span>
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#64748B] sm:text-[10px]">{content?.trust_stat2_label || 'Global Warranty'}</span>
              </div>
            </div>

          </div>

          {/* Right Image Column */}
          <div className={`relative w-full transition-all delay-500 duration-[1500ms] ease-out md:w-1/2 ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}>
            <div className="absolute inset-x-[-1rem] bottom-[-3.5rem] top-8 bg-[#0A192F] md:hidden"></div>

            {/* Outer Frame */}
            <div className="relative z-10 h-[320px] w-full rounded-sm bg-white p-3 shadow-[0_20px_50px_rgba(10,25,47,0.15)] sm:h-[420px] sm:p-4 md:-ml-12 md:mt-0 md:h-[450px] lg:-ml-24 lg:h-[650px]">
              {/* Inner Image */}
              <div className="relative h-full w-full overflow-hidden rounded-sm bg-[#0A192F]">
                <img
                  src={getImageUrl(content?.image || '/storage/media/61/home-banner-watches.png')}
                  alt="Luxury Watches"
                  className="h-full w-full object-cover object-center opacity-95 transition-transform duration-[2000ms] ease-out hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://placehold.co/1000x1200/0A192F/F0F4F8?text=Luxury+Watch';
                  }}
                />
              </div>
            </div>

            {/* Solid Accent Block (Floating) */}
            <div className={`absolute -bottom-5 right-4 z-20 rounded-sm bg-[#C39F6F] p-4 shadow-xl transition-all delay-[1200ms] duration-1000 sm:right-8 sm:p-6 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
              <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-[#0A192F]/80 sm:text-[10px]">{content?.floating_badge_label || 'New Arrival'}</span>
              <span className="block font-serif text-lg text-[#0A192F] sm:text-xl">{content?.floating_badge_title || 'Chronograph Series'}</span>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
