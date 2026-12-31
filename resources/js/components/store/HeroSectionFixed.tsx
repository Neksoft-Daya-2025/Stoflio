import React, { useState, useEffect } from 'react';
import storeTheme from '@/config/store-theme';
import { getImageUrl } from '@/utils/image-helper';
import { Link } from '@inertiajs/react';

interface HeroSectionProps {
  content?: any;
  title?: string;
  subtitle?: string;
  buttonText?: string;
  buttonLink?: string;
  image?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  baseUrl?: string;
}

export default function HeroSection({
  content,
  title,
  subtitle,
  buttonText,
  buttonLink,
  image,
  secondaryButtonText = "Discover More",
  secondaryButtonLink = "/collections",
  baseUrl
}: HeroSectionProps) {
  const heroTitle = content?.title || title || storeTheme.homepage.heroSection.title;
  const heroSubtitle = content?.subtitle || subtitle || storeTheme.homepage.heroSection.subtitle;
  const heroButtonText = content?.button_text || buttonText || storeTheme.homepage.heroSection.buttonText;
  const rawButtonLink = content?.button_link || buttonLink || storeTheme.homepage.heroSection.buttonLink;
  const heroButtonLink = baseUrl ? `${baseUrl}${rawButtonLink}` : rawButtonLink;
  const heroImage = content?.image || image || storeTheme.homepage.heroSection.image;

  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    setIsVisible(true);
  }, []);
  
  const fadeIn = isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4';
  const fadeInDelay = isVisible ? 'opacity-100 translate-y-0 delay-200' : 'opacity-0 translate-y-4';

  return (
    <section className="relative w-full h-[80vh] min-h-[600px] bg-white flex items-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img 
          src={getImageUrl(heroImage)} 
          alt="Hero" 
          className="w-full h-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://placehold.co/1920x1080?text=Premium+Collection';
          }}
        />
        <div className="absolute inset-0 bg-black/40"></div>
      </div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-2xl text-white">
          <div className={`mb-4 tracking-widest text-sm font-bold uppercase transition-all duration-700 ease-out ${fadeIn}`}>
            {content?.badge_text || 'Premium Collection'}
          </div>
          <h1 className={`text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight transition-all duration-700 ease-out ${fadeInDelay}`}>
            {heroTitle}
          </h1>
          <p className={`text-lg md:text-xl text-white/90 mb-10 max-w-lg transition-all duration-700 ease-out delay-300 ${fadeIn}`}>
            {heroSubtitle}
          </p>
          <div className={`flex flex-wrap gap-4 transition-all duration-700 ease-out delay-500 ${fadeIn}`}>
            <a 
              href={heroButtonLink} 
              className="bg-white text-black px-10 py-4 font-bold uppercase tracking-wider hover:bg-gray-100 transition-colors"
            >
              {heroButtonText}
            </a>
            <a 
              href={baseUrl ? `${baseUrl}${content?.secondary_button_link || secondaryButtonLink}` : (content?.secondary_button_link || secondaryButtonLink)} 
              className="border border-white text-white px-10 py-4 font-bold uppercase tracking-wider hover:bg-white hover:text-black transition-colors"
            >
              {content?.secondary_button_text || secondaryButtonText}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}