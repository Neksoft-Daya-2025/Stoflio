import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';

interface JewelryHeroSectionProps {
  content?: any;
}

export default function JewelryHeroSection({ content }: JewelryHeroSectionProps) {
  const { props } = usePage();
  const store = props.store;
  const baseUrl = props.base_url;

  return (
    <section className="relative w-full min-h-[90vh] flex flex-col-reverse lg:flex-row bg-[#0D3830]">
      {/* Text Content */}
      <div className="w-full lg:w-5/12 flex flex-col px-8 lg:px-20 py-12 lg:py-16 z-10 min-h-[50vh] lg:min-h-[90vh]">
        <div className="max-w-xl my-auto">
          <span className="text-[#EAE0CB] text-sm font-semibold tracking-wider mb-6 block">
            {content?.badge_text || 'The High Jewelry Collection'}
          </span>
          
          <h1 className="text-[#EAE0CB] text-5xl lg:text-7xl font-serif  leading-[1.1] mb-8">
            {content?.title || 'Timeless Elegance.'}
          </h1>
          
          <p className="text-[#EAE0CB] opacity-90 text-lg font-light leading-relaxed mb-12">
            {content?.subtitle || 'Discover exquisite jewelry crafted with precision and passion. Each piece tells a story of heritage and artistry.'}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6">
            <Link 
              href={content?.button_link ? `${baseUrl}${content.button_link}` : '#'}
              className="inline-flex justify-center items-center bg-[#EAE0CB] text-[#0D3830] px-10 py-4 text-sm tracking-wide font-bold hover:bg-white transition-colors duration-500"
            >
              {content?.button_text || 'Discover Now'}
            </Link>
            <Link 
              href={content?.secondary_button_link ? `${baseUrl}${content.secondary_button_link}` : '#'}
              className="inline-flex justify-center items-center border border-[#EAE0CB] text-[#EAE0CB] px-10 py-4 text-sm tracking-wide font-medium hover:bg-[#EAE0CB] hover:text-[#0D3830] transition-colors duration-500"
            >
              {content?.secondary_button_text || 'Book a Boutique Visit'}
            </Link>
          </div>
        </div>
        
        {/* Info Boxes / Heritage Flags */}
        <div className="mt-auto pt-8 border-t border-[#1F4C43] grid grid-cols-2 sm:grid-cols-3 gap-6">
          {(content?.info_boxes || [
            { title: 'Lifetime Warranty', description: 'Protected' },
            { title: 'Certified', description: 'Authentic' },
            { title: 'Bespoke', description: 'Custom Made' }
          ]).map((box: any, index: number) => (
            <div key={index}>
              <h3 className="text-base font-semibold text-white mb-1">{box.title}</h3>
              <p className="text-sm text-[#EAE0CB] opacity-80">{box.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Image Side */}
      <div className="w-full lg:w-7/12 min-h-[50vh] lg:min-h-[90vh] relative">
        <img
          src={getImageUrl(content?.image || '/storage/media/21/home-banner-jewelry.png')}
          alt="Luxury Jewelry"
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://placehold.co/1200x1600/222222/B8985B?text=Jewelry+Campaign';
          }}
        />
      </div>
    </section>
  );
}
