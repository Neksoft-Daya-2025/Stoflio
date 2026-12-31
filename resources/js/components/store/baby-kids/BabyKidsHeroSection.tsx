import React, { useState, useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { ArrowRight } from 'lucide-react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsHeroSectionProps {
  content?: any;
  storeContent?: any;
}

export default function BabyKidsHeroSection({ content, storeContent }: BabyKidsHeroSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const baseUrl = props.base_url;
  const [isVisible, setIsVisible] = useState(false);

  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const heroContent = content || {};
  const trustBadges = heroContent.trust_badges || [
    { title: 'Premium Quality', subtitle: 'Safety First' },
    { title: '50K+ Families', subtitle: 'Love our products' },
    { title: '4.9 Star Rating', subtitle: 'Trusted by parents' }
  ];

  return (
    <section
      className="relative w-full min-h-[85vh] font-sans bg-white overflow-hidden flex items-center"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >

      {/* ─── FULL BLEED RIGHT IMAGE ─── */}
      <div className={`absolute right-0 top-0 bottom-0 w-full lg:w-[65%] z-0 transition-all duration-1000 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'}`}>
        <img
          src={getImageUrl(heroContent.image || '/storage/media/52/home-banner-baby-kids.png')}
          alt="Baby & Kids Premium Collection"
          className="w-full h-full object-cover object-center lg:object-[40%_center]"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://placehold.co/1920x1080/EAF1F3/5A8B9C?text=Baby+Boutique';
          }}
        />
      </div>


      {/* ─── LEFT PULL-OUT PANEL ─── */}
      <div className="relative z-10 w-[95%] sm:w-[90%] lg:w-[50%] xl:w-[48%] h-full flex items-center py-12 lg:py-0">
        
        <div className={`w-full bg-[var(--primary)] p-8 sm:p-12 lg:py-20 lg:pl-12 xl:pl-20 lg:pr-16 xl:pr-24 rounded-r-[3rem] sm:rounded-r-[3.5rem] lg:rounded-r-[4rem] shadow-[8px_8px_20px_0px_rgba(44,74,82,0.08),_16px_0_30px_-8px_rgba(44,74,82,0.07)] lg:mr-[-10%] transition-all duration-700 delay-200 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-12'}`}>

          {/* Badge */}
          {heroContent.badge_text && (
            <div className="inline-flex items-center gap-2 bg-white text-[var(--primary)] px-4 py-2 rounded-2xl text-[11px] font-bold tracking-widest uppercase mb-6 shadow-sm">
              <svg className="w-3 h-3 text-[var(--primary)]" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5z" /></svg>
              {heroContent.badge_text}
            </div>
          )}

          {/* Title */}
          <h1 className="text-5xl sm:text-6xl lg:text-[4.2rem] xl:text-[4.8rem] font-extrabold text-white leading-[1.05] tracking-tight mb-6">
            {heroContent.title || 'Little Ones, Big Dreams'}
          </h1>

          {/* Subtitle */}
          <p className="text-[15px] sm:text-base text-[#EFECF3] mb-10 leading-relaxed font-medium w-full">
            {heroContent.subtitle || 'Discover adorable, comfortable, and safe clothing designed for your precious little ones. From newborns to toddlers, we have everything to keep them happy and stylish.'}
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-12">
            {heroContent.button_text && (
              <a
                href={heroContent.button_link && heroContent.button_link !== '#' ? `${baseUrl}${heroContent.button_link}` : generateStoreUrl('store.products', store)}
                className="inline-flex items-center justify-center w-full sm:w-auto bg-[#EFECF3] text-[var(--primary)] hover:bg-white px-8 py-4 rounded-2xl font-semibold text-sm transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <span>{heroContent.button_text}</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </a>
            )}

            <a
              href={heroContent.secondary_button_link && heroContent.secondary_button_link !== '#' ? `${baseUrl}${heroContent.secondary_button_link}` : generateStoreUrl('store.products', store)}
              className="inline-flex items-center justify-center w-full sm:w-auto bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-2xl font-bold transition-all duration-300 hover:border-white hover:bg-white hover:text-[var(--primary)]"
            >
              <span>{heroContent.secondary_button_text || 'View Collection'}</span>
            </a>
          </div>

          {/* Trust Badges (Text Only) */}
          {trustBadges && trustBadges.length > 0 && (
            <div className="pt-8 border-t border-white/20 w-full grid grid-cols-1 sm:grid-cols-3 gap-6">
              {trustBadges.map((box: any, index: number) => (
                <div key={index} className="flex flex-col">
                  <h4 className="text-base font-bold text-white leading-tight mb-1">{box.title}</h4>
                  <p className="text-[13px] text-[#EFECF3] leading-tight font-medium">{box.subtitle}</p>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </section>
  );
}
