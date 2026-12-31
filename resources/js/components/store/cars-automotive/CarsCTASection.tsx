import React from 'react';
import { Settings, Phone, Truck, Award, ChevronRight } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface CTABox {
  icon: string;
  title: string;
  subtitle: string;
}

interface CTAContent {
  badge_text?: string;
  title?: string;
  description?: string;
  bottom_title?: string;
  bottom_description?: string;
  primary_button_text?: string;
  primary_button_link?: string;
  secondary_button_text?: string;
  secondary_button_link?: string;
}

interface CarsCTASectionProps {
  content?: CTAContent & { cta_boxes?: CTABox[] };
  ctaBoxes?: CTABox[];
}

const iconMap = {
  settings: Settings,
  phone: Phone,
  truck: Truck,
  award: Award,
};

export default function CarsCTASection({ content, ctaBoxes }: CarsCTASectionProps) {
  const { props } = usePage();
  const store = props.store;
  const ctaContent = content || {};
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'settings', title: 'Custom Builds', subtitle: 'Personalized performance packages tailored to your needs' },
    { icon: 'phone', title: 'Expert Support', subtitle: 'Technical assistance available 7 days a week' },
    { icon: 'truck', title: 'Fast Shipping', subtitle: 'Same-day shipping on most in-stock orders' },
    { icon: 'award', title: 'Pro Installation', subtitle: 'Certified mechanic network nationwide' },
  ];

  return (
    <section className="bg-white">

      {/* ── TOP PART: Feature Boxes (Light Grey Background) ── */}
      <div className="bg-[#F4F5F7] py-20">
        <div className="container mx-auto px-4">

          {/* Section Header */}
          <div className="mb-8">
            <div className="inline-block bg-[#CC0000] text-white px-3 py-1 text-[10px] font-bold tracking-[0.1em] uppercase mb-4">
              {ctaContent.badge_text || 'WHY CHOOSE US'}
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-[#111827] uppercase tracking-tight mb-3">
              {ctaContent.title || 'Trusted Brands'}
            </h2>
            <p className="text-sm text-[#5A5A5A] max-w-2xl leading-relaxed">
              {ctaContent.description || "We partner with the world's leading automotive manufacturers and performance brands."}
            </p>
          </div>

          {/* Feature Boxes Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200">
            {boxes.map((box, index) => {
              const IconComponent = iconMap[box.icon as keyof typeof iconMap] || Settings;
              return (
                <div
                  key={index}
                  className="group bg-white hover:bg-[#111827] p-8 transition-colors duration-300 cursor-default"
                >
                  {/* Icon */}
                  <div className="mb-6">
                    <div className="w-14 h-14 bg-[#F4F5F7] group-hover:bg-[#CC0000] flex items-center justify-center transition-colors duration-300">
                      <IconComponent className="w-7 h-7 text-[#CC0000] group-hover:text-white transition-colors duration-300" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* Red divider */}
                  <div className="w-8 h-0.5 bg-[#CC0000] mb-5"></div>

                  <h3 className="text-[15px] font-black text-[#111827] group-hover:text-white uppercase tracking-tight mb-2 transition-colors duration-300">
                    {box.title}
                  </h3>
                  <p className="text-[13px] text-[#5A5A5A] group-hover:text-gray-400 leading-relaxed transition-colors duration-300">
                    {box.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── BOTTOM PART: Dark Banner CTA ── */}
      <div className="bg-[#111827] py-20 relative overflow-hidden">
        {/* Subtle diagonal stripe background */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: 'repeating-linear-gradient(-45deg, #fff, #fff 1px, transparent 1px, transparent 24px)' }}
        ></div>


        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">

            {/* Left Text */}
            <div className="lg:w-[60%]">
              <h3 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight mb-4 leading-tight">
                {ctaContent.bottom_title || 'Ready to Boost Your Performance?'}
              </h3>
              <p className="text-[#9CA3AF] text-base leading-relaxed max-w-xl">
                {ctaContent.bottom_description || 'Join thousands of automotive enthusiasts who trust our expertise. Quality parts, expert guidance, and fast delivery — all in one place.'}
              </p>
            </div>

            {/* Right Buttons */}
            <div className="lg:w-[40%] flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-4 lg:justify-end">
              <a
                href={ctaContent.primary_button_link || generateStoreUrl('store.products', store)}
                className="inline-flex items-center justify-center px-8 py-4 bg-[#CC0000] hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group"
              >
                {ctaContent.primary_button_text || 'Shop Performance Parts'}
                <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
              </a>
              <a
                href={ctaContent.secondary_button_link || '/contact'}
                className="inline-flex items-center justify-center px-8 py-4 bg-transparent border border-white text-white hover:bg-white hover:text-[#111827] font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none group"
              >
                {ctaContent.secondary_button_text || 'Get Expert Consultation'}
                <Phone className="w-4 h-4 ml-2" strokeWidth={1.5} />
              </a>
            </div>

          </div>
        </div>
      </div>

    </section>
  );
}