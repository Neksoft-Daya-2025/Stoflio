import React from 'react';
import { usePage } from '@inertiajs/react';
import { Sparkles, Star, Truck, Users, User, Award, Gift, Heart } from 'lucide-react';

interface PerfumeCTASectionProps {
  content?: any;
  ctaBoxes?: any;
  bottomSection?: any;
}

// Icon mapping for CTA boxes
const getCTAIcon = (iconName: string) => {
  const icons: { [key: string]: any } = {
    nose: User,
    sparkles: Sparkles,
    star: Star,
    truck: Truck,
    users: Users,
    award: Award,
    gift: Gift,
    heart: Heart,
  };
  return icons[iconName] || Sparkles;
};

export default function PerfumeCTASection({ content, ctaBoxes, bottomSection }: PerfumeCTASectionProps) {
  const { props } = usePage();
  const storeContent = (props as any).storeContent;
  const baseUrl = (props as any).base_url || '';

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  // Get CTA boxes data
  const boxes = ctaBoxes || content?.cta_boxes || [];

  // Bottom section data
  const bottom = bottomSection || content || {};
  const badgeText = bottom?.badge_text;
  const mainTitle = bottom?.title;
  const mainDescription = bottom?.description;
  
  const bottomTitle = bottom?.bottom_title;
  const bottomDescription = bottom?.bottom_description;
  const primaryButtonText = bottom?.primary_button_text;
  const primaryButtonLink = bottom?.primary_button_link;
  const secondaryButtonText = bottom?.secondary_button_text;
  const secondaryButtonLink = bottom?.secondary_button_link;

  return (
    <section 
      className="relative py-24 lg:py-32 bg-[#F5EDE6] overflow-hidden"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-4 sm:px-8 lg:px-16 xl:px-24">
        <div className="max-w-[1400px] mx-auto">
          
          {/* ─── 1. TOP STATEMENT ─── */}
          {(badgeText || mainTitle || mainDescription) && (
            <div className="flex flex-col items-center text-center mb-16">
              {badgeText && (
                <div className="inline-block border px-5 py-2 mb-6 rounded-sm text-[11px] font-bold tracking-[0.15em] uppercase border-[var(--primary)] text-[var(--primary)]">
                  {badgeText}
                </div>
              )}
              {mainTitle && (
                <h2 className="text-4xl lg:text-5xl font-serif text-[var(--primary)] mb-6">
                  {mainTitle}
                </h2>
              )}
              {mainDescription && (
                <p className="text-lg text-gray-600 font-light leading-relaxed max-w-2xl mx-auto">
                  {mainDescription}
                </p>
              )}
            </div>
          )}

          {/* ─── 2. SERVICE CARDS GRID (Smaller Boxes) ─── */}
          {boxes && boxes.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
              {boxes.map((box: any, index: number) => {
                const Icon = getCTAIcon(box.icon);
                return (
                  <div
                    key={index}
                    className="group bg-white p-8 rounded-sm border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1 flex flex-col items-center text-center sm:items-start sm:text-left"
                  >
                    <div className="w-12 h-12 bg-[#F5EDE6] rounded-sm flex items-center justify-center mb-6 group-hover:bg-[var(--primary)] transition-colors duration-500">
                      <Icon className="w-5 h-5 text-[var(--primary)] group-hover:text-white transition-colors duration-500" />
                    </div>
                    <h3 className="font-serif text-lg text-[#1A1A1A] mb-3 group-hover:text-[var(--primary)] transition-colors duration-500">
                      {box.title}
                    </h3>
                    <p className="text-sm font-light text-gray-500 leading-relaxed">
                      {box.subtitle}
                    </p>
                    {box.link && box.link !== '#' && (
                      <a href={box.link} className="inline-flex items-center text-[10px] font-bold tracking-[0.15em] uppercase text-[var(--primary)] group-hover:text-[#1A1A1A] transition-colors duration-300 mt-auto">
                        Explore
                        <svg className="w-3.5 h-3.5 ml-2 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ─── 3. BOTTOM CTA BANNER ─── */}
          {(bottomTitle || bottomDescription || primaryButtonText || secondaryButtonText) && (
            <div className="relative bg-[var(--primary)] rounded-sm overflow-hidden p-10 lg:p-16 text-center shadow-lg">
              {/* Decorative Subtle Overlay */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{ 
                  backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.4) 0%, transparent 40%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.4) 0%, transparent 40%)'
                }}></div>
              </div>

              <div className="relative z-10">
                {bottomTitle && (
                  <h3 className="text-3xl lg:text-4xl font-serif text-[#F5EDE6] mb-5 leading-tight">
                    {bottomTitle}
                  </h3>
                )}
                {bottomDescription && (
                  <p className="text-base lg:text-lg text-[#F5EDE6]/80 font-light leading-relaxed mb-10 max-w-2xl mx-auto">
                    {bottomDescription}
                  </p>
                )}
                
                <div className="flex flex-col sm:flex-row gap-5 justify-center items-center">
                  {primaryButtonText && (
                    <a
                      href={primaryButtonLink ? `${baseUrl}${primaryButtonLink}` : '#'}
                      className="px-8 py-4 rounded-sm font-bold text-[11px] tracking-[0.15em] uppercase border transition-all duration-500 bg-[#F5EDE6] text-[var(--primary)] border-[#F5EDE6] hover:bg-transparent hover:text-[#F5EDE6] text-center w-full sm:w-auto"
                    >
                      {primaryButtonText}
                    </a>
                  )}
                  {secondaryButtonText && (
                    <a
                      href={secondaryButtonLink ? `${baseUrl}${secondaryButtonLink}` : '#'}
                      className="px-8 py-4 rounded-sm font-bold text-[11px] tracking-[0.15em] uppercase border transition-all duration-500 bg-transparent text-[#F5EDE6] border-[#F5EDE6] hover:bg-[#F5EDE6] hover:text-[var(--primary)] text-center w-full sm:w-auto"
                    >
                      {secondaryButtonText}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
