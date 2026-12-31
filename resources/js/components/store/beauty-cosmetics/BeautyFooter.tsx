import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { SocialIcon } from '@/utils/social-icons';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Mail, MapPin, Phone } from 'lucide-react';

interface FooterLink {
  name?: string;
  href?: string;
}

interface SocialLink {
  platform?: string;
  url?: string;
}

interface BeautyFooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
}

export default function BeautyFooter({ storeName = 'Beauty Store', logo, content = {} }: BeautyFooterProps) {
  const currentYear = new Date().getFullYear().toString();
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  const description = content?.description || 'Your trusted beauty destination for premium skincare, makeup, and wellness products.';
  const menu1Title = content?.menu1?.title || 'Customer Care';
  const menu2Title = content?.menu2?.title || 'Company';
  const menu1Links: FooterLink[] = Array.isArray(content?.menu1?.links) ? content.menu1.links : [
    { name: 'Beauty Consultation', href: '#' },
    { name: 'Shipping & Returns', href: '#' },
    { name: 'Contact Us', href: '#' },
    { name: 'Ingredient Guide', href: '#' }
  ];
  const menu2Links: FooterLink[] = Array.isArray(content?.menu2?.links) ? content.menu2.links : [
    { name: 'About Us', href: '#' },
    { name: 'Careers', href: '#' },
    { name: 'Press', href: '#' },
    { name: 'Privacy Policy', href: '#' }
  ];
  const address = content?.contact?.address || '456 Beauty Boulevard, Wellness District, CA 90210';
  const phone = content?.contact?.phone || '+1 (555) 239-8847';
  const email = content?.contact?.email || 'hello@beautystore.com';
  const socialLinks: SocialLink[] = Array.isArray(content?.social_links) ? content.social_links : [
    { platform: 'instagram', url: '' },
    { platform: 'youtube', url: '' },
    { platform: 'tiktok', url: '' },
    { platform: 'pinterest', url: '' }
  ];
  const copyrightText = (content?.copyright_text || '© {year} {store_name}. All rights reserved.')
    .replace('{year}', currentYear)
    .replace('{store_name}', storeName);

  return (
    <footer className="border-t border-[var(--primary-light)] bg-[#FFFAFA]" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 py-14 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.05fr_0.85fr_0.85fr_1fr]">
          <div>
            <Link href={generateStoreUrl('store.home', store)} className="mb-5 inline-flex">
              {logo ? (
                <img
                  src={getImageUrl(logo)}
                  alt={storeName}
                  className="sm:h-14 h-10 w-auto object-contain"
                  onError={(event) => {
                    (event.target as HTMLImageElement).src =
                      `https://placehold.co/220x80/fdf2f8/be185d?text=${encodeURIComponent(storeName)}`;
                  }}
                />
              ) : (
                <span className="font-serif text-2xl text-gray-900">{storeName}</span>
              )}
            </Link>

            <p className="max-w-sm text-sm leading-7 text-gray-500">
              {description}
            </p>
          </div>

          <div>
            <h3 className="mb-5 font-serif text-xl text-[var(--primary)]">{menu1Title}</h3>
            <ul className="space-y-3">
              {menu1Links.map((link, index) => (
                <li key={`${link.name || 'menu1'}-${index}`}>
                  <a href={link.href || '#'} className="text-sm text-gray-500 transition-colors duration-300 hover:text-[var(--primary)]">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-serif text-xl text-[var(--primary)]">{menu2Title}</h3>
            <ul className="space-y-3">
              {menu2Links.map((link, index) => (
                <li key={`${link.name || 'menu2'}-${index}`}>
                  <a href={link.href || '#'} className="text-sm text-gray-500 transition-colors duration-300 hover:text-[var(--primary)]">
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-5 font-serif text-xl text-[var(--primary)]">{content?.contact_title || 'Get in Touch'}</h3>
            <div className="space-y-4 text-sm text-gray-500">
              {address && (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center text-[var(--primary)]">
                    <MapPin className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                  <p className="leading-6">{address}</p>
                </div>
              )}
              {phone && (
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[var(--primary)]">
                    <Phone className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                  <a href={`tel:${phone}`} className="transition-colors duration-300 hover:text-[var(--primary)]">
                    {phone}
                  </a>
                </div>
              )}
              {email && (
                <div className="flex items-center gap-3">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center text-[var(--primary)]">
                    <Mail className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                  <a href={`mailto:${email}`} className="transition-colors duration-300 hover:text-[var(--primary)]">
                    {email}
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-[var(--primary-light)] pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-3">
            {socialLinks.map((social, index) => (
              <a
                key={`${social.platform || 'social'}-${index}`}
                href={social.url || '#'}
                target={social.url ? '_blank' : '_self'}
                rel={social.url ? 'noopener noreferrer' : undefined}
                className="group flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--primary-light)] bg-[#FFFAFA] text-[var(--primary)] transition-all duration-300 hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:!text-white"
                aria-label={social.platform || 'social link'}
              >
                <SocialIcon platform={social.platform || 'instagram'} size={18} className="text-current group-hover:!text-white" />
              </a>
            ))}
          </div>
          <p className="text-sm text-gray-500 md:text-right">{copyrightText}</p>
        </div>
      </div>
    </footer>
  );
}
