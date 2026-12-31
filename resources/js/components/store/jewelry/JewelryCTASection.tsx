import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import * as LucideIcons from 'lucide-react';

interface JewelryCTASectionProps {
  content?: any;
  ctaBoxes?: any;
  bottomSection?: any;
}

function toPascalCase(str: string): string {
  return str.replace(/(^|[-_])([a-z])/g, (_, __, c) => c.toUpperCase());
}

export default function JewelryCTASection({ content, ctaBoxes, bottomSection }: JewelryCTASectionProps) {
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'diamond', title: 'Custom Design', subtitle: 'Bring your vision to life' },
    { icon: 'clock', title: 'Watch Services', subtitle: 'Expert maintenance & repair' },
    { icon: 'gift', title: 'Gift Concierge', subtitle: 'Personalized gift selection' },
    { icon: 'star', title: 'VIP Membership', subtitle: 'Exclusive privileges & events' }
  ];

  return (
    <section className="py-24 bg-[#0D3830]">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {boxes.map((box: any, index: number) => (
            <div key={index} className="group text-center p-8 bg-[#0D3830] border border-[#1F4C43] hover:bg-[#EAE0CB] transition-all duration-500">
              {/* Icon */}
              <div className="w-14 h-14 bg-[#1F4C43] group-hover:bg-[#0D3830] flex items-center justify-center mx-auto mb-6 transition-colors duration-500">
                <div className="text-[#EAE0CB] transition-colors duration-500">
                  {(() => { const Icon = (LucideIcons as any)[toPascalCase(box.icon || 'gem')] || LucideIcons.Info; return <Icon className="w-8 h-8" />; })()}
                </div>
              </div>

              {/* Content */}
              <h3 className="font-serif text-lg text-[#EAE0CB] mb-3 group-hover:text-[#0D3830] transition-colors duration-500">
                {box.title}
              </h3>
              <p className="text-[#EAE0CB] opacity-70 group-hover:text-[#0D3830] group-hover:opacity-80 text-sm leading-relaxed transition-all duration-500">
                {box.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        {bottomSection && (
          <div className="text-center mt-16">
            <h3 className="text-3xl font-serif text-[#EAE0CB] mb-5">
              {bottomSection?.title || 'Experience Luxury Service'}
            </h3>
            <p className="text-[#EAE0CB] opacity-80 font-light mb-8 max-w-2xl mx-auto">
              {bottomSection?.description || 'Our dedicated team of jewelry experts is here to provide personalized service and ensure your complete satisfaction.'}
            </p>
            <Link
              href={bottomSection?.button_link || '#'}
              className="inline-flex items-center justify-center bg-[#EAE0CB] text-[#0D3830] px-10 py-4 text-sm font-medium tracking-wide hover:bg-white transition-colors duration-500"
            >
              {bottomSection?.button_text || 'Contact Our Experts'}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}