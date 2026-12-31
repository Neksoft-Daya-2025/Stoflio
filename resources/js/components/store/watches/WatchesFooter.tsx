import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { SocialIcon } from '@/utils/social-icons';

interface WatchesFooterProps {
  storeName: string;
  logo?: string;
  content?: any;
}

export default function WatchesFooter({ storeName, logo, content }: WatchesFooterProps) {
  const currentYear = new Date().getFullYear();
  const menuOneLinks = Array.isArray(content?.menu1?.links) ? content.menu1.links : [
    { name: 'Watch Care Guide', href: '/care-guide' },
    { name: 'Warranty & Service', href: '/warranty' },
    { name: 'Contact Experts', href: '/contact' },
    { name: 'Authentication', href: '/authentication' }
  ];
  const menuTwoLinks = Array.isArray(content?.menu2?.links) ? content.menu2.links : [
    { name: 'About Us', href: '/about' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
    { name: 'Privacy Policy', href: '/privacy' }
  ];
  const socialLinks = Array.isArray(content?.social_links) ? content.social_links : [
    { platform: 'instagram', url: '' },
    { platform: 'youtube', url: '' },
    { platform: 'facebook', url: '' },
    { platform: 'twitter', url: '' }
  ];

  return (
    <footer className="bg-[#0A192F] text-white">
      <div className="border-b border-white/10">
        <div className="container mx-auto px-4 py-10 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-8 border-b border-white/10 pb-10 md:flex-row md:items-center md:justify-between">
            <div className="shrink-0">
              {logo ? (
                <img src={getImageUrl(logo)} alt={storeName} className="h-12 sm:h-14 w-auto " />
              ) : (
                <h3 className="font-serif text-3xl tracking-tight text-white">{storeName}</h3>
              )}
            </div>
            <p className="max-w-xl text-sm font-light leading-7 text-[#B8C2CF] md:text-right">
              {content?.description || 'Your premier destination for luxury timepieces. Curating the world\'s finest watches with uncompromising attention to quality and authenticity.'}
            </p>
          </div>

          <div className="grid gap-10 py-8 md:grid-cols-3 lg:grid-cols-[1fr_1fr_1.2fr]">
            <div>
              <h4 className="mb-5 font-serif text-xl text-[#C39F6F]">
                {content?.menu1?.title || 'Customer Service'}
              </h4>
              <ul className="space-y-3">
                {menuOneLinks.map((link: any, index: number) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-sm font-light text-[#B8C2CF] transition-colors duration-300 hover:text-white"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-5 font-serif text-xl text-[#C39F6F]">
                {content?.menu2?.title || 'Company'}
              </h4>
              <ul className="space-y-3">
                {menuTwoLinks.map((link: any, index: number) => (
                  <li key={index}>
                    <a
                      href={link.href}
                      className="text-sm font-light text-[#B8C2CF] transition-colors duration-300 hover:text-white"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="mb-5 font-serif text-xl text-[#C39F6F]">{content?.contact_title || 'Contact'}</h4>
              <div className="space-y-4">
                <div className="flex gap-3">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#C39F6F]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-light leading-6 text-[#B8C2CF]">
                    {content?.contact?.address || '456 Horological Avenue, Timepiece District, NY 10019'}
                  </span>
                </div>
                <div className="flex gap-3">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#C39F6F]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  <span className="text-sm font-light text-[#B8C2CF]">
                    {content?.contact?.phone || '+1 (555) 928-2463'}
                  </span>
                </div>
                <div className="flex gap-3">
                  <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#C39F6F]" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                  <span className="text-sm font-light text-[#B8C2CF]">
                    {content?.contact?.email || 'hello@watchstore.com'}
                  </span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                {socialLinks.map((social: any, index: number) => (
                  <a
                    key={index}
                    href={social.url || '#'}
                    className="flex h-10 w-10 items-center justify-center rounded-sm border border-white/15 text-[#B8C2CF] transition-colors duration-300 hover:border-[#C39F6F] hover:bg-[#C39F6F] hover:text-[#0A192F]"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.platform}
                  >
                    <SocialIcon platform={social.platform} size={17} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-7 sm:px-8 lg:px-12">
        <div className="text-center">
          <p className="text-sm font-light text-[#B8C2CF]">
            {(content?.copyright_text || '© {year} {store_name}. All rights reserved.')
              .replace('{year}', currentYear.toString())
              .replace('{store_name}', storeName)}
          </p>
        </div>
      </div>
    </footer>
  );
}
