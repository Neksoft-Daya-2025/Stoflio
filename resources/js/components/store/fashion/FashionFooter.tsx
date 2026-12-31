import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { SocialIcon } from '@/utils/social-icons';

interface FashionFooterProps {
    storeName?: string;
    logo?: string;
    content?: any;
}

export default function FashionFooter({ storeName = 'Fashion Store', logo, content = {} }: FashionFooterProps) {
    const { props } = usePage();
    const store = props.store;

    const socialLinks = Array.isArray(content?.social_links) ? content.social_links : [
        { platform: 'instagram', url: '' },
        { platform: 'facebook', url: '' },
        { platform: 'twitter', url: '' },
        { platform: 'youtube', url: '' },
    ];

    return (
        <footer className="border-t border-gray-100 bg-white">
            {/* Main Footer - Simple & Clean */}
            <div className="container mx-auto px-6 py-12 lg:px-12">
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
                    {/* Brand Column */}
                    <div className="lg:col-span-2">
                        {logo ? (
                            <Link href={generateStoreUrl('store.home', store)} className="mb-4 inline-block">
                                <img
                                    src={getImageUrl(logo)}
                                    alt={storeName}
                                    className="h-10 sm:h-14 object-contain"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                            `https://placehold.co/200x80/9A3B52/ffffff?text=${encodeURIComponent(storeName)}`;
                                    }}
                                />
                            </Link>
                        ) : (
                            <Link href={generateStoreUrl('store.home', store)} className="mb-4 inline-block">
                                <h2 className="text-xl font-semibold text-[#4A2A33]">{storeName}</h2>
                            </Link>
                        )}
                        <p className="mb-6 max-w-md text-sm leading-relaxed text-gray-500">
                            {content?.description || 'Curating contemporary fashion for the modern lifestyle.'}
                        </p>

                        {/* Social Links - Simple Row */}
                        <div className="flex gap-4">
                            {socialLinks.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.url || '#'}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-600 transition-colors hover:bg-[#9A3B52] hover:text-white"
                                >
                                    <SocialIcon platform={social.platform} size={14} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links Column 1 */}
                    <div>
                        <h3 className="mb-4 text-sm font-medium text-[#4A2A33]">{content?.menu1?.title || 'Help'}</h3>
                        <ul className="space-y-2">
                            {(
                                Array.isArray(content?.menu1?.links) ? content.menu1.links : [
                                    { name: 'Size Guide', href: '/size-guide' },
                                    { name: 'Shipping', href: '/shipping' },
                                    { name: 'Returns', href: '/returns' },
                                    { name: 'Contact', href: '/contact' },
                                ]
                            ).map((link, index) => (
                                <li key={index}>
                                    <a href={link.href} className="text-sm text-gray-500 transition-colors hover:text-[#9A3B52]">
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Links Column 2 */}
                    <div>
                        <h3 className="mb-4 text-sm font-medium text-[#4A2A33]">{content?.menu2?.title || 'Company'}</h3>
                        <ul className="space-y-2">
                            {(
                                Array.isArray(content?.menu2?.links) ? content.menu2.links : [
                                    { name: 'About', href: '/about' },
                                    { name: 'Careers', href: '/careers' },
                                    { name: 'Press', href: '/press' },
                                    { name: 'Privacy', href: '/privacy' },
                                ]
                            ).map((link, index) => (
                                <li key={index}>
                                    <a href={link.href} className="text-sm text-gray-500 transition-colors hover:text-[#9A3B52]">
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Column */}
                    <div>
                        <h3 className="mb-4 text-sm font-medium text-[#4A2A33]">{content?.contact_title || 'Contact Us'}</h3>
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#9A3B52]" />
                                <div>
                                    <p className="text-gray-400r mb-1 text-xs">Address</p>
                                    <p className="text-sm leading-relaxed text-gray-600">
                                        {content?.contact?.address || '789 Fashion Avenue, Style District, NY 10018'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Phone className="h-4 w-4 flex-shrink-0 text-[#9A3B52]" />
                                <div>
                                    <p className="text-gray-400r mb-1 text-xs">Phone</p>
                                    <a
                                        href={`tel:${content?.contact?.phone || '+1 (555) 328-4466'}`}
                                        className="text-sm text-gray-600 transition-colors hover:text-[#9A3B52]"
                                    >
                                        {content?.contact?.phone || '+1 (555) 328-4466'}
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Mail className="h-4 w-4 flex-shrink-0 text-[#9A3B52]" />
                                <div>
                                    <p className="text-gray-400r mb-1 text-xs">Email</p>
                                    <a
                                        href={`mailto:${content?.contact?.email || 'hello@fashionstore.com'}`}
                                        className="text-sm text-gray-600 transition-colors hover:text-[#9A3B52]"
                                    >
                                        {content?.contact?.email || 'hello@fashionstore.com'}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Bar - Minimal */}
            <div className="border-t border-gray-100 bg-gray-50">
                <div className="container mx-auto px-6 py-4 lg:px-12">
                    <div className="flex flex-col items-center justify-center gap-4 text-sm text-gray-500 md:flex-row">
                        <p>
                            {content?.copyright_text?.replace('{year}', new Date().getFullYear().toString()).replace('{store_name}', storeName) ||
                                `© ${new Date().getFullYear()} ${storeName}. All rights reserved.`}
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
