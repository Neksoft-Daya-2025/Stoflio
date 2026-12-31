import React from 'react';
import * as LucideIcons from 'lucide-react';

interface WatchesCTASectionProps {
  content?: any;
  ctaBoxes?: any;
  bottomSection?: any;
}

function toPascalCase(str: string): string {
  return str.replace(/(^|[-_])([a-z])/g, (_, __, c) => c.toUpperCase());
}

export default function WatchesCTASection({ content, ctaBoxes, bottomSection }: WatchesCTASectionProps) {
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'shield', title: 'Authentic Watches', subtitle: '100% genuine guaranteed' },
    { icon: 'award', title: '5 Year Warranty', subtitle: 'Global maintenance coverage' },
    { icon: 'truck', title: 'Secure Delivery', subtitle: 'Fully insured shipping' },
    { icon: 'users', title: 'Concierge Service', subtitle: 'Personal shopping assistant' }
  ];

  return (
    <section className="py-14 bg-[#0A192F]">
      <div className="container mx-auto px-4 sm:px-8 lg:px-12">

        {/* Top Header */}
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="w-8 h-[2px] bg-[#C39F6F]"></div>
            <span className="text-[#C39F6F] text-xs font-bold tracking-[0.2em] uppercase">
              {content?.badge_text || 'The STOFLIO Promise'}
            </span>
            <div className="w-8 h-[2px] bg-[#C39F6F]"></div>
          </div>
          <h2 className="text-4xl md:text-5xl font-serif text-white tracking-tight">
            {content?.title || 'Uncompromising Standards'}
          </h2>
        </div>

        {/* CTA Boxes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {boxes.map((box: any, index: number) => {
            const Icon = (LucideIcons as any)[toPascalCase(box.icon || 'shield')] || LucideIcons.Info;
            return (
              <div key={index} className="text-center group">
                <div className="mb-6 flex items-center justify-center transform group-hover:-translate-y-2 transition-transform duration-500">
                  <Icon className="w-10 h-10 text-[#C39F6F]" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-serif text-white mb-3">
                  {box.title}
                </h3>
                <p className="text-[#94A3B8] text-sm font-light max-w-[220px] mx-auto">
                  {box.subtitle}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="text-center max-w-3xl mx-auto pt-12 border-t border-white/10">
          <h3 className="text-4xl font-serif text-white mb-6">
            {bottomSection?.title || 'Join the Elite Circle'}
          </h3>
          <p className="text-[#94A3B8] text-base font-light mb-10 max-w-xl mx-auto leading-relaxed">
            {bottomSection?.description || 'Experience personalized service and exclusive access to the world\'s finest limited-edition timepieces.'}
          </p>
          <a
            href={bottomSection?.button_link || '#'}
            className="inline-block bg-[#C39F6F] text-white px-12 py-4 text-xs font-bold tracking-[0.2em] uppercase hover:bg-white hover:text-[#0A192F] transition-colors duration-300 rounded-sm"
          >
            {bottomSection?.button_text || 'Register Interest'}
          </a>
        </div>

      </div>
    </section>
  );
}
