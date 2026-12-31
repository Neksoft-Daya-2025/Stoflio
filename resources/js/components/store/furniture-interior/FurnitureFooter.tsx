import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { Link } from '@inertiajs/react';
import { SocialIcon } from '@/utils/social-icons';

interface FurnitureFooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
}

function FurnitureFooter({ storeName, logo, content }: FurnitureFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#2C2A28] text-[#F5F2EC] pt-20 pb-8">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 mb-12">
          
          {/* Brand & Description */}
          <div className="lg:col-span-1">
            <div className="mb-8">
              {logo ? (
                <img 
                  src={getImageUrl(logo)} 
                  alt={storeName} 
                  className="h-12 sm:h-14 w-auto object-contain" 
                />
              ) : (
                <h3 className="text-3xl font-serif text-[#F5F2EC]">{storeName}</h3>
              )}
            </div>
            <p className="text-[#F5F2EC]/60 text-sm font-light leading-relaxed mb-8">
              {content?.description}
            </p>
            
            {/* Social Links */}
            <div className="flex flex-wrap gap-3">
              {Array.isArray(content?.social_links) && content.social_links.map((social: any, index: number) => (
                <a
                  key={index}
                  href={social.url || '#'}
                  target={social.url ? '_blank' : '_self'}
                  rel={social.url ? 'noopener noreferrer' : undefined}
                  className="w-10 h-10 rounded-full flex items-center justify-center border border-[#F5F2EC]/20 text-[#F5F2EC]/80 hover:bg-[#9A7E64] hover:text-[#F5F2EC] hover:border-[#9A7E64] transition-all duration-500"
                  aria-label={social.platform}
                >
                  <SocialIcon platform={social.platform} size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Menu 1 */}
          <div>
            <h4 className="text-base font-semibold mb-6 text-[#9A7E64]">
              {content?.menu1?.title}
            </h4>
            <ul className="space-y-4">
              {Array.isArray(content?.menu1?.links) && content.menu1.links.map((link: any, index: number) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="text-[#F5F2EC]/60 text-sm font-light hover:text-[#9A7E64] transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Menu 2 */}
          <div>
            <h4 className="text-base font-semibold mb-6 text-[#9A7E64]">
              {content?.menu2?.title}
            </h4>
            <ul className="space-y-4">
              {Array.isArray(content?.menu2?.links) && content.menu2.links.map((link: any, index: number) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="text-[#F5F2EC]/60 text-sm font-light hover:text-[#9A7E64] transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-base font-semibold mb-6 text-[#9A7E64]">
              {content?.contact_title || 'Contact Info'}
            </h4>
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <svg className="w-5 h-5 text-[#9A7E64] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-[#F5F2EC]/60 text-sm font-light leading-relaxed">
                  {content?.contact?.address}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#9A7E64] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href={`tel:${content?.contact?.phone}`} className="text-[#F5F2EC]/60 text-sm font-light hover:text-[#9A7E64] transition-colors duration-300">
                  {content?.contact?.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 text-[#9A7E64] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href={`mailto:${content?.contact?.email}`} className="text-[#F5F2EC]/60 text-sm font-light hover:text-[#9A7E64] transition-colors duration-300">
                  {content?.contact?.email}
                </a>
              </div>
            </div>
          </div>
          
        </div>

        {/* Bottom Bar - Only Database Driven Values */}
        <div className="border-t border-[#F5F2EC]/10 pt-8 text-center">
          <p className="text-[#F5F2EC]/40 text-sm font-light">
            {(content?.copyright_text || '© {year} {store_name}. All rights reserved.')
              .replace('{year}', currentYear.toString())
              .replace('{store_name}', storeName || 'Furniture Store')}
          </p>
        </div>

      </div>
    </footer>
  );
}

export default FurnitureFooter;