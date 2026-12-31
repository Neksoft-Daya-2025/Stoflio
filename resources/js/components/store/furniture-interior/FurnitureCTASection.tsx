import React from 'react';

interface FurnitureCTASectionProps {
  content?: any;
  ctaBoxes?: any;
  bottomSection?: any;
}

function FurnitureCTASection({ content, ctaBoxes, bottomSection }: FurnitureCTASectionProps) {
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'palette', title: 'Interior Design', subtitle: 'Professional consultation for every room' },
    { icon: 'ruler', title: 'Custom Furniture', subtitle: 'Bespoke pieces crafted to your vision' },
    { icon: 'home', title: 'Room Planning', subtitle: '3D visualization & layout planning' },
    { icon: 'award', title: 'Premium Materials', subtitle: 'Sustainable & luxury finishes' }
  ];

  const ctaBottom = bottomSection || {};

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'palette':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zM21 5a2 2 0 00-2-2h-4a2 2 0 00-2 2v12a4 4 0 004 4h4a2 2 0 002-2V5z" />
          </svg>
        );
      case 'ruler':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        );
      case 'home':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        );
      case 'award':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
    }
  };

  return (
    <section className="bg-[#F5F2EC] py-16 lg:py-20">
      <div className="container mx-auto px-6 lg:px-12">

        {/* ── Service Pillars ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#2C2A28]/8 border border-[#2C2A28]/8 rounded-2xl overflow-hidden mb-16">
          {boxes.map((box: any, index: number) => (
            <div
              key={index}
              className="group bg-[#F5F2EC] hover:bg-[#2C2A28] transition-colors duration-500 p-10 flex flex-col items-start gap-5"
            >
              {/* Icon Circle */}
              <div className="w-12 h-12 rounded-full border border-[#9A7E64]/40 group-hover:border-[#9A7E64] flex items-center justify-center text-[#9A7E64] transition-colors duration-500">
                {renderIcon(box.icon)}
              </div>

              {/* Text */}
              <div>
                <h3 className="text-lg font-serif text-[#2C2A28] group-hover:text-[#F5F2EC] transition-colors duration-500 mb-2">
                  {box.title}
                </h3>
                <p className="text-sm text-[#2C2A28]/60 group-hover:text-[#F5F2EC]/60 font-light leading-relaxed transition-colors duration-500">
                  {box.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Big CTA Block ── */}
        <div className="relative rounded-2xl overflow-hidden bg-[#2C2A28]">
          
          {/* Decorative ambient shapes */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#9A7E64]/10 blur-3xl"></div>
            <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-[#9A7E64]/5 blur-3xl"></div>
          </div>

          <div className="relative z-10 py-10 lg:py-12 px-10 lg:px-20 flex flex-col lg:flex-row items-center justify-between gap-12">
            
            {/* Left: Text */}
            <div className="max-w-2xl text-center lg:text-left">
              <h2 className="text-4xl lg:text-5xl xl:text-6xl font-serif text-[#F5F2EC] leading-[1.1] mb-6">
                {ctaBottom?.title || 'Ready to Design Your Dream Home?'}
              </h2>
              <p className="text-[#F5F2EC]/60 font-light leading-relaxed text-lg">
                {ctaBottom?.description || 'Schedule a free consultation with our furniture experts and bring your vision to life.'}
              </p>
            </div>

            {/* Right: Buttons */}
            <div className="flex flex-col gap-4 shrink-0 w-full lg:w-auto">
              <a
                href={ctaBottom?.primary_button_link || '#consultation'}
                className="px-10 py-4 bg-[#9A7E64] text-white text-sm font-medium rounded-full hover:bg-[#F5F2EC] hover:text-[#2C2A28] transition-colors duration-500 text-center"
              >
                {ctaBottom?.primary_button_text || 'Book Free Consultation'}
              </a>
              <a
                href={ctaBottom?.secondary_button_link || '#portfolio'}
                className="px-10 py-4 border border-[#F5F2EC]/20 text-[#F5F2EC] text-sm font-medium rounded-full hover:bg-[#F5F2EC]/10 transition-colors duration-500 text-center"
              >
                {ctaBottom?.secondary_button_text || 'View Portfolio'}
              </a>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}

export default FurnitureCTASection;