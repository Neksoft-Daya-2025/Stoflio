import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';

interface PerfumeBrandLogoSliderProps {
  content?: any;
}

export default function PerfumeBrandLogoSlider({ content }: PerfumeBrandLogoSliderProps) {
  const { props } = usePage();
  const storeContent = (props as any).storeContent;
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  // Get dynamic content from JSON
  const title = content?.title;
  const description = content?.description;
  const bottomTitle = content?.bottom_title;
  const bottomDescription = content?.bottom_description;
  const bottomButtonText = content?.bottom_button_text;
  const bottomButtonLink = content?.bottom_button_link;

  // Handle both nested structure (logos.value) and extracted structure (logos)
  const logos = Array.isArray(content?.logos) ? content.logos : [];

  // Only render if we have logos
  if (!logos || logos.length === 0) {
    return null;
  }

  // Duplicate logos for seamless infinite scroll
  const duplicatedLogos = [...logos, ...logos];

  return (
    <section 
      className="py-16 lg:py-20 bg-[#F5EDE6]"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto">
          
          {/* Section Header */}
          {(title || description) && (
            <div className="text-center mb-14">
              {title && (
                <h2 className="text-4xl lg:text-5xl font-serif text-[var(--primary)] mb-6">
                  {title}
                </h2>
              )}
              
              {description && (
                <p className="text-lg text-gray-600 font-light leading-relaxed max-w-2xl mx-auto">
                  {description}
                </p>
              )}
            </div>
          )}

          {/* Logo Slider - Infinite Scroll */}
          <div className="relative overflow-hidden mb-16">
            <div className="flex animate-perfume-scroll items-center gap-16">
              {duplicatedLogos.map((logo, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 w-40 h-24 flex items-center justify-center group"
                >
                  <img
                    src={getImageUrl(logo.image)}
                    alt={logo.name || `Brand ${(index % logos.length) + 1}`}
                    className="max-w-full max-h-full object-contain opacity-30 grayscale transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://placehold.co/160x96/F5EDE6/B5603E?text=Brand+${(index % logos.length) + 1}`;
                    }}
                  />
                </div>
              ))}
            </div>
            
            {/* Gradient Overlays */}
            <div className="absolute left-0 top-0 w-32 h-full bg-gradient-to-r from-[#F5EDE6] to-transparent pointer-events-none"></div>
            <div className="absolute right-0 top-0 w-32 h-full bg-gradient-to-l from-[#F5EDE6] to-transparent pointer-events-none"></div>
          </div>

          {/* Bottom CTA Section */}
          {(bottomTitle || bottomDescription || bottomButtonText) && (
            <div className="bg-white rounded-sm p-10 lg:p-12 text-center border border-[var(--primary)]/10">
              {bottomTitle && (
                <h3 className="text-2xl font-serif text-[var(--primary)] mb-4">
                  {bottomTitle}
                </h3>
              )}
              
              {bottomDescription && (
                <p className="text-gray-600 font-light leading-relaxed mb-8 max-w-2xl mx-auto">
                  {bottomDescription}
                </p>
              )}
              
              {bottomButtonText && (
                <a
                  href={bottomButtonLink || '#'}
                  className="inline-block px-10 py-4 rounded-sm bg-[var(--primary)] text-white border border-[var(--primary)] hover:bg-transparent hover:text-[var(--primary)] transition-all duration-500 text-[11px] font-bold tracking-[0.15em] uppercase"
                >
                  {bottomButtonText}
                </a>
              )}
            </div>
          )}

        </div>
      </div>

      <style jsx>{`
        @keyframes perfume-scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        
        .animate-perfume-scroll {
          animation: perfume-scroll 35s linear infinite;
          width: fit-content;
        }
        
        .animate-perfume-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </section>
  );
}
