import React from 'react';
import { getImageUrl } from '../../../utils/image-helper';
import { ChevronRight } from 'lucide-react';

interface BrandLogo {
  image: string;
}

interface BrandContent {
  title?: string;
  description?: string;
  logos?: BrandLogo[];
  bottom_title?: string;
  bottom_description?: string;
  bottom_button_text?: string;
  bottom_button_link?: string;
}

interface CarsBrandLogoSliderProps {
  content?: BrandContent;
}

const BRAND_NAMES = ['BOSCH', 'MICHELIN', 'BREMBO', 'KYB', 'NGK', 'MOBIL 1', 'MONROE', 'DENSO'];

export default function CarsBrandLogoSlider({ content }: CarsBrandLogoSliderProps) {
  const brandContent = content || {};

  const logos: BrandLogo[] = Array.isArray(brandContent.logos) ? brandContent.logos : [];

  const displayLogos = logos.length > 0 ? logos : BRAND_NAMES.map(() => ({ image: '' }));

  // Duplicate logos for infinite scroll effect
  const sliderLogos = [...displayLogos, ...displayLogos];

  // Show grid if 6 or fewer logos, otherwise show auto-scroll slider
  const useSlider = displayLogos.length > 6;

  return (
    <section className="bg-[#F5F5F5] py-16">
      <div className="container mx-auto px-4">

        {/* ── Section Header ── */}
        <div className="mb-8">
          <h2 className="text-4xl lg:text-5xl font-black text-[#111827] uppercase tracking-tight mb-3">
            {brandContent.title || 'Trusted Brands'}
          </h2>
          <p className="text-sm text-[#5A5A5A] max-w-2xl leading-relaxed">
            {brandContent.description || "We partner with the world's leading automotive manufacturers and performance brands."}
          </p>
        </div>

        {/* ── Logos: Grid (≤6) or Auto-Scroll Slider (>6) ── */}
        {useSlider ? (
          /* SLIDER MODE — CSS infinite scroll, no library needed */
          <div className="overflow-hidden border border-gray-300 bg-white mb-0">
            <style>{`
              @keyframes brand-scroll {
                0%   { transform: translateX(0); }
                100% { transform: translateX(-50%); }
              }
              .brand-track {
                display: flex;
                animation: brand-scroll 28s linear infinite;
                width: max-content;
              }
              .brand-track:hover {
                animation-play-state: paused;
              }
            `}</style>
            <div className="brand-track">
              {sliderLogos.map((logo, index) => (
                <div
                  key={index}
                  className="group flex-shrink-0 w-40 h-20 bg-white border-r border-gray-200 border-b-2 border-b-transparent hover:border-b-[#CC0000] flex items-center justify-center transition-all duration-300 cursor-default px-6"
                >
                  {logo.image ? (
                    <img
                      src={getImageUrl(logo.image)}
                      alt={`Brand ${(index % displayLogos.length) + 1}`}
                      className="max-h-8 w-auto object-contain filter grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                    />
                  ) : (
                    <span className="text-[#bbb] group-hover:text-[#CC0000] text-[11px] font-black tracking-[0.1em] uppercase transition-colors duration-300 text-center">
                      {BRAND_NAMES[index % BRAND_NAMES.length]}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* GRID MODE — fixed 6-column row */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border border-gray-300 bg-gray-300 gap-px mb-0">
            {displayLogos.map((logo, index) => (
              <div
                key={index}
                className="group bg-white h-20 border-b-2 border-b-transparent hover:border-b-[#CC0000] flex items-center justify-center transition-all duration-300 cursor-default px-6"
              >
                {logo.image ? (
                  <img
                    src={getImageUrl(logo.image)}
                    alt={`Brand ${index + 1}`}
                    className="max-h-8 w-auto object-contain filter grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300"
                  />
                ) : (
                  <span className="text-[#bbb] group-hover:text-[#CC0000] text-[11px] font-black tracking-[0.1em] uppercase transition-colors duration-300 text-center">
                    {BRAND_NAMES[index % BRAND_NAMES.length]}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ── Bottom CTA Strip ── */}
        <div className="bg-white border border-t-0 border-gray-300 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-[14px] font-black text-[#111827] uppercase tracking-tight mb-1">
              {brandContent.bottom_title || "Can't Find Your Brand?"}
            </h3>
            <p className="text-[12px] text-[#5A5A5A]">
              {brandContent.bottom_description || 'We work with hundreds of automotive brands. Contact us for special orders.'}
            </p>
          </div>
          <a
            href={brandContent.bottom_button_link || '/contact'}
            className="inline-flex items-center px-6 py-3 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group shrink-0"
          >
            {brandContent.bottom_button_text || 'CONTACT US'}
            <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
          </a>
        </div>

      </div>
    </section>
  );
}