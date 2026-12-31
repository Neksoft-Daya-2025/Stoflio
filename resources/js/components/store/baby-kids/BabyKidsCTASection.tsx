import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface BabyKidsCTASectionProps {
  content?: any;
  ctaBoxes?: any;
  storeContent?: any;
}

export default function BabyKidsCTASection({ content, ctaBoxes, storeContent }: BabyKidsCTASectionProps) {
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';
  
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'gift', title: 'Gift Cards', subtitle: 'Perfect for baby showers' },
    { icon: 'star', title: 'Size Exchange', subtitle: 'Easy returns & exchanges' },
    { icon: 'users', title: 'Parent Community', subtitle: 'Join our parenting tips group' },
    { icon: 'truck', title: 'Fast Delivery', subtitle: 'Same-day delivery available' }
  ];

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'gift':
        return (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
          </svg>
        );
      case 'star':
        return (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
          </svg>
        );
      case 'users':
        return (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case 'truck':
        return (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 104 0m-4 0a2 2 0 114 0m6 0a2 2 0 104 0m-4 0a2 2 0 114 0" />
          </svg>
        );
      default:
        return (
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 13l4 4L19 7" />
          </svg>
        );
    }
  };

  return (
    <section
      className="py-20 lg:py-28 bg-[#EFECF3] relative overflow-hidden"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      <div className="absolute top-0 right-0 w-1/3 h-full bg-white/40 blur-[120px] pointer-events-none rounded-full transform translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-1/4 h-3/4 bg-[var(--primary)]/5 blur-[100px] pointer-events-none rounded-full transform -translate-x-1/2"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-[1400px] relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          
          {/* ── Main CTA Box (Left Side) ── */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-10 sm:p-14 lg:p-16 flex flex-col justify-center relative overflow-hidden shadow-[0_8px_30px_rgba(44,74,82,0.04)] border border-[#EAE4F2]">
            
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#EAE4F2] rounded-full mix-blend-multiply blur-3xl opacity-60"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#F5B84B]/10 rounded-full mix-blend-multiply blur-3xl opacity-60"></div>
            
            <div className="relative z-10 flex flex-col h-full justify-center">
              <div>
                <span className="inline-block px-4 py-1.5 bg-[#EFECF3] text-[#342A45] rounded-full text-xs font-black tracking-widest uppercase mb-8 shadow-sm">
                  {content?.badge_text || 'Join Our Family'}
                </span>
                <h2 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-extrabold text-[#342A45] leading-[1.15] tracking-tight mb-6">
                  {content?.heading || 'Ready to Shop for Your Little One?'}
                </h2>
                <p className="text-lg text-[#837398] mb-12 leading-relaxed font-medium">
                  {content?.subheading || 'Join thousands of happy parents who trust us for their children\'s clothing needs.'}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 mt-auto">
                <Link
                  href={generateStoreUrl('store.products', store)}
                  className="inline-flex items-center justify-center w-full sm:w-auto bg-[var(--primary)] hover:opacity-90 text-white px-8 py-4 rounded-2xl font-bold transition-all duration-300 shadow-[0_8px_20px_rgba(90,139,156,0.2)] hover:shadow-[0_12px_25px_rgba(90,139,156,0.3)] hover:-translate-y-1"
                >
                  <span>{content?.primary_button_text || 'Start Shopping'}</span>
                  <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                
                <Link
                  href={content?.secondary_button_link || '/size-guide'}
                  className="inline-flex items-center justify-center w-full sm:w-auto bg-white border-2 border-[#EAE4F2] text-[var(--primary)] px-8 py-4 rounded-2xl font-bold transition-all duration-300 hover:border-[var(--primary)] hover:bg-[#EFECF3]"
                >
                  <span>{content?.secondary_button_text || 'Size Guide'}</span>
                </Link>
              </div>
            </div>
          </div>

          {/* ── Features Grid (Right Side) ── */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
            {boxes.map((box: any, index: number) => (
              <div
                key={index}
                className="group bg-white border border-[#EAE4F2] rounded-3xl p-8 sm:p-10 hover:shadow-[0_20px_40px_rgba(44,74,82,0.08)] hover:border-transparent hover:-translate-y-2 transition-all duration-500 relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute -right-8 -top-8 w-40 h-40 bg-[#EFECF3] rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 ease-out scale-50 group-hover:scale-100 pointer-events-none"></div>
                
                <div className="relative z-10">
                  <div className="w-16 h-16 bg-[#EFECF3] text-[var(--primary)] rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:bg-[var(--primary)] group-hover:text-white transition-all duration-500 ease-out shadow-sm">
                    {getIcon(box.icon)}
                  </div>
                  <h3 className="text-xl font-extrabold text-[#342A45] mb-3 group-hover:text-[var(--primary)] transition-colors duration-300">
                    {box.title}
                  </h3>
                  <p className="text-base text-[#837398] leading-relaxed font-medium">
                    {box.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
        </div>
      </div>
    </section>
  );
}
