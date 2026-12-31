import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { SocialIcon } from '@/utils/social-icons';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface JewelryFooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
}

export default function JewelryFooter({ storeName = 'Luxury Jewelry', logo, content = {} }: JewelryFooterProps) {
  const { props } = usePage();
  const store = props.store;

  const menuLinks = Array.isArray(content.menu?.links) ? content.menu.links : [
    { name: 'Jewelry Care', href: '#' },
    { name: 'Sizing Guide', href: '#' },
    { name: 'Heritage', href: '#' },
    { name: 'Contact', href: '#' }
  ];
  const socialLinks = Array.isArray(content.social_links) ? content.social_links : [];
  const copyrightText = (content.copyright_text || '© {year} {store_name}. All rights reserved.')
    .replace('{year}', new Date().getFullYear().toString())
    .replace('{store_name}', storeName);

  return (
    <footer className="bg-[#0D3830]">
      <div className="container mx-auto px-4 pb-8 pt-16 lg:px-12">
        <div className="grid grid-cols-1 gap-12 border-b border-[#EAE0CB]/20 pb-12 lg:grid-cols-[1.15fr_1fr_0.75fr] lg:items-start">
          <div>
            <Link href={generateStoreUrl('store.home', store)} className="mb-2 inline-flex">
              {logo ? (
                <img
                  src={getImageUrl(logo)}
                  alt={storeName}
                  className="sm:h-16 h-12 w-auto object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/220x80/0D3830/EAE0CB?text=${encodeURIComponent(storeName)}`;
                  }}
                />
              ) : (
                <span className="font-serif text-3xl text-[#EAE0CB]">{storeName}</span>
              )}
            </Link>
            <p className="max-w-xl text-sm font-light leading-7 text-[#EAE0CB]/70">
              {content.description || 'Fine jewelry and luxury goods since our founding.'}
            </p>
          </div>

          <div>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {menuLinks.map((link: any, index: number) => (
                <a
                  key={`${link.name || 'footer-link'}-${index}`}
                  href={link.href || '#'}
                  className="text-sm font-light text-[#EAE0CB]/70 transition-colors duration-300 hover:text-[#EAE0CB]"
                >
                  {link.name}
                </a>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 lg:justify-end">
            {socialLinks.map((social: any, index: number) => (
              <a
                key={`${social.platform || 'social'}-${index}`}
                href={social.url || '#'}
                target={social.url ? '_blank' : '_self'}
                rel={social.url ? 'noopener noreferrer' : undefined}
                className="group flex h-10 w-10 items-center justify-center border border-[#EAE0CB]/25 text-[#EAE0CB]/70 transition-colors duration-300 hover:bg-[#EAE0CB] hover:!text-[#0D3830]"
                aria-label={social.platform || 'social link'}
              >
                <SocialIcon platform={social.platform || 'instagram'} size={17} className="text-current group-hover:!text-[#0D3830]" />
              </a>
            ))}
          </div>
        </div>

        <div className="pt-8 text-center">
          <p className="text-sm font-light text-[#EAE0CB]/60">
            {copyrightText}
          </p>
        </div>
      </div>
    </footer>
  );
}
