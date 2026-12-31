import React, { useState } from 'react';
import storeTheme from '@/config/store-theme';
import { Mail, Phone, MapPin, Send } from 'lucide-react';
import { SocialIcon } from '@/utils/social-icons';
import { usePage, Link } from '@inertiajs/react';
import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';

interface FooterProps {
  storeName?: string;
  logo?: string;
  content?: any;
}

export default function Footer({
  storeName = storeTheme.store.name,
  logo = storeTheme.store.logo,
  content = {}
}: FooterProps) {
  const footerContent = content || {};
  const description = footerContent.description || storeTheme.store.description;
  const address = footerContent.contact?.address || storeTheme.store.address;
  const email = footerContent.contact?.email || storeTheme.store.contactEmail;
  const phone = footerContent.contact?.phone || storeTheme.store.contactPhone;
  const socialLinks = footerContent.social_links || storeTheme.store.socialLinks || {};
  const copyrightText = footerContent.copyright_text || storeTheme.footer.copyrightText;
  const currentYear = new Date().getFullYear().toString();

  const [newsLetterEmail, setNewsLetterEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { props } = usePage();
  const store = props.store;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch(route('api.newsletter.subscribe'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
          email: newsLetterEmail,
          store_slug: store?.slug
        })
      });

      const data = await response.json();

      if (data.success) {
        setIsSubmitted(true);
        setNewsLetterEmail('');
        setTimeout(() => setIsSubmitted(false), 5000);
      } else {
        setError(data.message || 'Failed to subscribe. Please try again.');
      }
    } catch (error) {
      setError('Failed to subscribe. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="bg-gray-50 pt-16 pb-8 border-t border-gray-200">
      <div className="container mx-auto px-4 lg:px-8">

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16 mb-12">

          {/* Left - Brand Info */}
          <div>
            <Link href={generateStoreUrl('store.home', store)} className="inline-block mb-6">
              <img
                src={getImageUrl(logo)}
                alt={storeName}
                className="sm:h-14 h-12 object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://placehold.co/200x80/000/fff?text=${encodeURIComponent(storeName)}`;
                }}
              />
            </Link>
            <p className="text-gray-600 text-sm leading-relaxed mb-8">
              {description}
            </p>
            <div className="flex gap-3">
              {Array.isArray(socialLinks) ? socialLinks.map((social, index) => {
                return (
                  <a
                    key={index}
                    href={social.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-9 h-9 border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-900 hover:text-white hover:border-gray-900 transition-colors"
                    aria-label={social.platform}
                  >
                    <SocialIcon platform={social.platform} size={14} />
                  </a>
                );
              }) : null}
            </div>
          </div>

          {/* Center - Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6">
              {footerContent.menu?.title || 'Quick Links'}
            </h3>
            <ul className="space-y-3">
              {footerContent.menu?.links?.map((link: any, linkIndex: number) => (
                <li key={linkIndex}>
                  <a href={link.href} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                    {link.name}
                  </a>
                </li>
              )) || [
                <li key="about"><a href="/about" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">About Us</a></li>,
                <li key="contact"><a href="/contact" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Contact Us</a></li>
              ]}
            </ul>
          </div>

          {/* Right - Contact + Newsletter */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6">Contact Us</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start">
                <MapPin className="h-4 w-4 text-gray-900 mr-3 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-gray-500 leading-relaxed">{address}</span>
              </li>
              <li className="flex items-center">
                <Phone className="h-4 w-4 text-gray-900 mr-3 flex-shrink-0" strokeWidth={1.5} />
                <a href={`tel:${phone}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  {phone}
                </a>
              </li>
              <li className="flex items-center">
                <Mail className="h-4 w-4 text-gray-900 mr-3 flex-shrink-0" strokeWidth={1.5} />
                <a href={`mailto:${email}`} className="text-sm text-gray-500 hover:text-gray-900 transition-colors">
                  {email}
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div className="max-w-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Newsletter</h4>
              <form onSubmit={handleSubmit} className="flex gap-2">
                <div className="flex-1">
                  <input
                    type="email"
                    value={newsLetterEmail}
                    onChange={(e) => setNewsLetterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full px-3 py-2.5 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-gray-900 transition-colors"
                    required
                    disabled={isLoading}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center px-3 py-2.5 !bg-gray-900 text-white hover:!bg-black transition-colors disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="text-xs font-bold uppercase tracking-widest">...</span>
                  ) : (
                    <Send className="h-4 w-4" strokeWidth={1.5} />
                  )}
                </button>
              </form>
              {isSubmitted && (
                <p className="mt-2 text-xs text-green-600">Thank you for subscribing!</p>
              )}
              {error && (
                <p className="mt-2 text-xs text-red-600">{error}</p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500">
            {copyrightText.replace('{year}', currentYear).replace('{store_name}', storeName)}
          </p>
        </div>
      </div>
    </footer>
  );
}
