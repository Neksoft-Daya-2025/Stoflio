import React from 'react';
import { getImageUrl } from '@/utils/image-helper';
import { Link, usePage } from '@inertiajs/react';
import { SocialIcon } from '@/utils/social-icons';

interface PerfumeFooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
}

export default function PerfumeFooter({ storeName, logo, content }: PerfumeFooterProps) {
  const currentYear = new Date().getFullYear();
  const { props } = usePage();
  const storeContent = (props as any).storeContent;
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';

  return (
    <footer 
      className="bg-[var(--primary)] text-[#F5EDE6] border-t border-[var(--primary)]"
      style={{ '--primary': primaryColor } as any}
    >
      <div className="w-full px-6 sm:px-12 lg:px-16 xl:px-24">
        <div className="max-w-[1400px] mx-auto">
          
          {/* Main Footer Content - Medium Spacing */}
          <div className="py-12 lg:py-16">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
              
              <div className="flex flex-col items-start lg:pr-6">
                <Link href="/" className="mb-5 block">
                  {logo ? (
                    <img src={getImageUrl(logo)} alt={storeName} className="h-12 sm:h-14" />
                  ) : (
                    <span className="text-2xl font-serif text-[#F5EDE6]">{storeName}</span>
                  )}
                </Link>
                <p className="text-[#F5EDE6]/80 font-light leading-relaxed text-sm">
                  {content?.description || 'Your premier destination for luxury fragrances and perfumes. Curating the world\'s finest scents from prestigious houses and emerging artisan perfumers.'}
                </p>
              </div>

              {/* Column 2: Menu 1 */}
              {content?.menu1 && (
              <div>
                <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5EDE6] mb-5">
                  {content.menu1.title}
                </h3>
                <ul className="space-y-3">
                  {Array.isArray(content.menu1.links) && content.menu1.links.map((link: any, index: number) => (
                    <li key={index}>
                      <Link
                        href={link.href}
                        className="text-sm text-[#F5EDE6]/70 hover:text-[#F5EDE6] transition-colors duration-300 font-light"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              )}

              {/* Column 3: Menu 2 */}
              {content?.menu2 && (
              <div>
                <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5EDE6] mb-5">
                  {content.menu2.title}
                </h3>
                <ul className="space-y-3">
                  {Array.isArray(content.menu2.links) && content.menu2.links.map((link: any, index: number) => (
                    <li key={index}>
                      <Link
                        href={link.href}
                        className="text-sm text-[#F5EDE6]/70 hover:text-[#F5EDE6] transition-colors duration-300 font-light"
                      >
                        {link.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              )}

              {/* Column 4: Contact & Socials */}
              <div className="flex flex-col items-start">
                <h3 className="text-xs font-bold tracking-widest uppercase text-[#F5EDE6] mb-5">
                  {content?.contact_title || 'Contact Us'}
                </h3>
                
                <address className="not-italic text-sm text-[#F5EDE6]/70 font-light leading-relaxed mb-5">
                  <span className="block mb-1.5">
                    {content?.contact?.address || '456 Perfume Boulevard, Scent District, NY 10019'}
                  </span>
                  <a
                    href={`tel:${content?.contact?.phone || '+1 (555) 372-3687'}`}
                    className="block mb-1.5 hover:text-[#F5EDE6] transition-colors duration-300"
                  >
                    {content?.contact?.phone || '+1 (555) 372-3687'}
                  </a>
                  <a
                    href={`mailto:${content?.contact?.email || 'hello@fragrancehouse.com'}`}
                    className="block hover:text-[#F5EDE6] transition-colors duration-300"
                  >
                    {content?.contact?.email || 'hello@fragrancehouse.com'}
                  </a>
                </address>

                {/* Social Links Mini-Grid */}
                <div className="flex items-center gap-3">
                  {Array.isArray(content?.social_links) && content.social_links.map((social: any, index: number) => (
                    <a
                      key={index}
                      href={social.url || '#'}
                      target={social.url ? '_blank' : '_self'}
                      rel={social.url ? 'noopener noreferrer' : undefined}
                      className="w-8 h-8 flex items-center justify-center rounded-sm border border-[#F5EDE6]/20 text-[#F5EDE6]/80 hover:bg-[#F5EDE6] hover:text-[var(--primary)] transition-all duration-300"
                      aria-label={social.platform}
                    >
                      <SocialIcon platform={social.platform} size={15} />
                    </a>
                  ))}
                </div>
              </div>

            </div>
          </div>

          {/* Bottom Copyright Bar - Tighter Padding */}
          <div className="border-t border-[#F5EDE6]/20 py-5">
            <div className="text-center">
              <p className="text-[#F5EDE6]/60 text-sm font-light">
                {content?.copyright_text?.replace('{year}', currentYear.toString()).replace('{store_name}', storeName || 'Store') || 
                 `© ${currentYear} ${storeName}. All rights reserved.`}
              </p>
            </div>
          </div>

        </div>
      </div>
    </footer>
  );
}