import React from 'react';
import { usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { Link } from '@inertiajs/react';
import { SocialIcon } from '@/utils/social-icons';

interface BabyKidsFooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
  storeContent?: any;
}

export default function BabyKidsFooter({ storeName, logo, content, storeContent }: BabyKidsFooterProps) {
  const { props } = usePage();
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[var(--primary)] text-white pt-16 pb-8" style={{ '--primary': primaryColor } as React.CSSProperties}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12">
          
          {/* Brand & Description */}
          <div>
            <div className="mb-6">
              {logo ? (
                <img 
                  src={getImageUrl(logo)} 
                  alt={storeName} 
                  className="h-14 sm:h-16 w-auto object-contain" 
                />
              ) : (
                <h3 className="text-2xl font-extrabold text-white">{storeName}</h3>
              )}
            </div>
            <p className="text-white/80 text-sm font-medium leading-relaxed mb-6">
              {content?.description || 'Quality clothing and essentials for your little ones. Safe, comfortable, and adorable.'}
            </p>
            
            <div className="flex flex-wrap gap-2">
              {Array.isArray(content?.social_links) && content.social_links.map((social: any, index: number) => (
                <a
                  key={index}
                  href={social.url || '#'}
                  target={social.url ? '_blank' : '_self'}
                  rel={social.url ? 'noopener noreferrer' : undefined}
                  className="w-10 h-10 rounded-2xl flex items-center justify-center bg-white/10 text-white hover:bg-white hover:text-[var(--primary)] transition-all duration-300"
                  aria-label={social.platform}
                >
                  <SocialIcon platform={social.platform} size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Menu 1 */}
          <div>
            <h4 className="text-base font-bold mb-5 text-white">
              {content?.menu1?.title || 'Customer Care'}
            </h4>
            <ul className="space-y-3">
              {Array.isArray(content?.menu1?.links) && content.menu1.links.map((link: any, index: number) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="text-white/80 text-sm font-medium hover:text-white transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Menu 2 */}
          <div>
            <h4 className="text-base font-bold mb-5 text-white">
              {content?.menu2?.title || 'Company'}
            </h4>
            <ul className="space-y-3">
              {Array.isArray(content?.menu2?.links) && content.menu2.links.map((link: any, index: number) => (
                <li key={index}>
                  <Link
                    href={link.href}
                    className="text-white/80 text-sm font-medium hover:text-white transition-colors duration-300"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-base font-bold mb-5 text-white">
              {content?.contact_title || 'Contact Us'}
            </h4>
            <div className="space-y-4">
              {content?.contact?.address && (
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-white/80 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-white/80 text-sm font-medium leading-relaxed">
                    {content.contact.address}
                  </p>
                </div>
              )}
              {content?.contact?.phone && (
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-white/80 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <a href={`tel:${content.contact.phone}`} className="text-white/80 text-sm font-medium hover:text-white transition-colors duration-300">
                    {content.contact.phone}
                  </a>
                </div>
              )}
              {content?.contact?.email && (
                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-white/80 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <a href={`mailto:${content.contact.email}`} className="text-white/80 text-sm font-medium hover:text-white transition-colors duration-300">
                    {content.contact.email}
                  </a>
                </div>
              )}
            </div>
          </div>
          
        </div>

        <div className="border-t border-white/20 pt-6 text-center">
          <p className="text-white/70 text-sm font-medium">
            {(content?.copyright_text || '© {year} {store_name}. All rights reserved.')
              .replace('{year}', currentYear.toString())
              .replace('{store_name}', storeName || 'Baby & Kids Store')}
          </p>
        </div>

      </div>
    </footer>
  );
}
