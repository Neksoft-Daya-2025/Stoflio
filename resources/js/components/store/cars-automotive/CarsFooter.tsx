import React from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { getImageUrl } from '@/utils/image-helper';
import { SocialIcon } from '@/utils/social-icons';

interface FooterLink {
  name: string;
  href: string;
}

interface SocialLink {
  platform: string;
  url: string;
}

interface FooterContent {
  description?: string;
  contact_title?: string;
  menu1?: { title?: string; links?: FooterLink[]; };
  menu2?: { title?: string; links?: FooterLink[]; };
  contact?: { address?: string; phone?: string; email?: string; };
  business_hours?: { title?: string; hours?: Array<{ days: string; time: string; status: string }>; };
  social_links?: SocialLink[];
  copyright_text?: string;
}

interface CarsFooterProps {
  storeName: string;
  logo?: string;
  content?: FooterContent;
}

export default function CarsFooter({ storeName, logo, content }: CarsFooterProps) {
  const footerContent = content || {};
  const currentYear = new Date().getFullYear();
  
  const socialArray = Array.isArray(footerContent.social_links) ? footerContent.social_links : [];

  const hoursArray = Array.isArray(footerContent.business_hours?.hours)
    ? footerContent.business_hours.hours
    : [
        { days: 'Monday - Friday', time: '8:00 AM - 6:00 PM', status: 'open' },
        { days: 'Saturday', time: '9:00 AM - 4:00 PM', status: 'open' },
        { days: 'Sunday', time: 'Closed', status: 'closed' }
      ];

  return (
    <footer className="bg-[#111827]">
      
      {/* Main Footer - Split Layout */}
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT SIDE - Large Brand Section (5 cols) */}
          <div className="lg:col-span-5 border-r border-white/10 pr-0 lg:pr-12">
            
            {/* Logo/Brand */}
            <div className="mb-6">
              {logo ? (
                <img src={getImageUrl(logo)} alt={storeName} className="h-12 sm:h-14 w-auto" />
              ) : (
                <h3 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-tight leading-none">
                  {storeName}
                </h3>
              )}
            </div>

            {/* Large Description */}
            <p className="text-base text-[#9CA3AF] leading-relaxed mb-8 max-w-md">
              {footerContent.description || 'Your trusted destination for premium automotive parts, performance upgrades, and expert service. Quality parts, competitive prices, fast shipping.'}
            </p>

            {/* Business Hours - Prominent */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-[#CC0000]" strokeWidth={2} />
                <h4 className="text-sm font-black text-white uppercase tracking-[0.1em]">
                  {footerContent.business_hours?.title || 'Store Hours'}
                </h4>
              </div>
              <div className="bg-[#0D0D0D] p-5 rounded-none border-l-4 border-[#CC0000]">
                <div className="space-y-2">
                  {hoursArray.map((schedule, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm text-[#9CA3AF] font-medium">{schedule.days}</span>
                      <span className={`text-sm font-bold ${schedule.status === 'closed' ? 'text-gray-600' : 'text-[#CC0000]'}`}>
                        {schedule.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE - Compact Info Grid (7 cols split into 3) */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 lg:gap-10">
              
              {/* Column 1: Quick Links */}
              <div>
                <div className="mb-5">
                  <div className="w-8 h-0.5 bg-[#CC0000] mb-3"></div>
                  <h4 className="text-sm font-black text-white uppercase tracking-[0.1em]">
                  {footerContent.menu1?.title || 'Quick Links'}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {(Array.isArray(footerContent.menu1?.links) ? footerContent.menu1.links : [
                    { name: 'Shop All', href: '/products' },
                    { name: 'Categories', href: '/categories' },
                    { name: 'New Arrivals', href: '/new' },
                    { name: 'Sale', href: '/sale' },
                    { name: 'Blog', href: '/blog' }
                  ]).map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        className="text-sm text-[#9CA3AF] hover:text-white transition-colors inline-block hover:translate-x-1 duration-200"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Support */}
              <div>
                <div className="mb-5">
                  <div className="w-8 h-0.5 bg-[#CC0000] mb-3"></div>
                  <h4 className="text-sm font-black text-white uppercase tracking-[0.1em]">
                  {footerContent.menu2?.title || 'Support'}
                  </h4>
                </div>
                <ul className="space-y-2.5">
                  {(Array.isArray(footerContent.menu2?.links) ? footerContent.menu2.links : [
                    { name: 'Contact Us', href: '/contact' },
                    { name: 'Shipping', href: '/shipping' },
                    { name: 'Returns', href: '/returns' },
                    { name: 'FAQ', href: '/faq' },
                    { name: 'Track Order', href: '/track' }
                  ]).map((link, index) => (
                    <li key={index}>
                      <a
                        href={link.href}
                        className="text-sm text-[#9CA3AF] hover:text-white transition-colors inline-block hover:translate-x-1 duration-200"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Contact */}
              <div>
                <div className="mb-5">
                  <div className="w-8 h-0.5 bg-[#CC0000] mb-3"></div>
                  <h4 className="text-sm font-black text-white uppercase tracking-[0.1em]">
                  {footerContent.contact_title || 'Contact'}
                  </h4>
                </div>
                <div className="space-y-4">
                  {footerContent.contact?.address && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#CC0000] mt-0.5 shrink-0" strokeWidth={2} />
                      <span className="text-sm text-[#9CA3AF] leading-relaxed">
                        {footerContent.contact?.address}
                      </span>
                    </div>
                  )}
                  
                  {footerContent.contact?.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="w-4 h-4 text-[#CC0000] shrink-0" strokeWidth={2} />
                      <a 
                        href={`tel:${footerContent.contact?.phone || ''}`} 
                        className="text-sm text-[#9CA3AF] hover:text-white transition-colors"
                      >
                        {footerContent.contact?.phone}
                      </a>
                    </div>
                  )}
                  
                  {footerContent.contact?.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-[#CC0000] shrink-0" strokeWidth={2} />
                      <a 
                        href={`mailto:${footerContent.contact?.email || ''}`}
                        className="text-sm text-[#9CA3AF] hover:text-white transition-colors break-all"
                      >
                        {footerContent.contact?.email}
                      </a>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-white/10 bg-[#0D0D0D]">
        <div className="container mx-auto px-4 py-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            
            {/* Left: Social Icons */}
            <div className="flex gap-3 order-2 md:order-1">
              {socialArray.length > 0 ? (
                socialArray.map((social, index) => (
                  <a
                    key={index}
                    href={social.url || '#'}
                    target={social.url ? '_blank' : '_self'}
                    rel={social.url ? 'noopener noreferrer' : undefined}
                    className="w-9 h-9 bg-white/5 hover:bg-[#CC0000] border border-white/10 hover:border-[#CC0000] flex items-center justify-center transition-all duration-300 rounded-none"
                    aria-label={social.platform}
                  >
                    <SocialIcon platform={social.platform} size={16} className="text-white" />
                  </a>
                ))
              ) : (
                <div className="text-sm text-[#9CA3AF]">Connect with us</div>
              )}
            </div>

            {/* Right: Copyright */}
            <p className="text-sm text-[#9CA3AF] text-center md:text-right order-1 md:order-2">
              {(footerContent.copyright_text || `© ${currentYear} ${storeName}. All rights reserved.`)
                .replace('{year}', currentYear.toString())
                .replace('{store_name}', storeName)}
            </p>

          </div>
        </div>
      </div>

    </footer>
  );
}
