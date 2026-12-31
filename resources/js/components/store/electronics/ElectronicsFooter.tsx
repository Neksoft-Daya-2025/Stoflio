import { getImageUrl } from '@/utils/image-helper';
import { SocialIcon } from '@/utils/social-icons';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { Link, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface FooterLink {
    name?: string;
    href?: string;
}

interface SocialLink {
    platform?: string;
    url?: string;
}

interface FooterContent {
    description?: string;
    menu1?: {
        title?: string;
        links?: FooterLink[];
    };
    menu2?: {
        title?: string;
        links?: FooterLink[];
    };
    contact?: {
        address?: string;
        phone?: string;
        email?: string;
    };
    social_links?: SocialLink[];
    copyright_text?: string;
}

interface ElectronicsFooterProps {
    storeName?: string;
    logo?: string;
    content?: FooterContent;
}

interface PageProps {
    store?: {
        id?: number;
        slug?: string;
        theme?: string;
    };
}

const fallbackMenu1: FooterLink[] = [
    { name: 'Tech Support', href: '#' },
    { name: 'Warranty', href: '#' },
    { name: 'Returns', href: '#' },
    { name: 'Setup Guide', href: '#' },
];

const fallbackMenu2: FooterLink[] = [
    { name: 'About Us', href: '#' },
    { name: 'Careers', href: '#' },
    { name: 'Press', href: '#' },
    { name: 'Privacy Policy', href: '#' },
];

const fallbackSocialLinks: SocialLink[] = [
    { platform: 'youtube', url: '' },
    { platform: 'twitter', url: '' },
    { platform: 'instagram', url: '' },
    { platform: 'linkedin', url: '' },
];

export default function ElectronicsFooter({ storeName = 'Electronics Store', logo, content = {} }: ElectronicsFooterProps) {
    const { props } = usePage<PageProps>();
    const store = props.store;
    const currentYear = new Date().getFullYear().toString();
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [error, setError] = useState('');

    const description = content.description || 'Your trusted destination for premium electronics and innovative gadgets with expert support and warranty.';
    const menu1Title = content.menu1?.title || 'Support';
    const menu2Title = content.menu2?.title || 'Company';
    const menu1Links = Array.isArray(content.menu1?.links) ? content.menu1.links : fallbackMenu1;
    const menu2Links = Array.isArray(content.menu2?.links) ? content.menu2.links : fallbackMenu2;
    const address = content.contact?.address || '456 Tech Avenue, Innovation District, CA 94105';
    const phone = content.contact?.phone || '+1 (555) 123-TECH';
    const email = content.contact?.email || 'support@electronicsstore.com';
    const socialLinks = Array.isArray(content.social_links) ? content.social_links : fallbackSocialLinks;
    const copyrightText = (content.copyright_text || '© {year} {store_name}. All rights reserved.')
        .replace('{year}', currentYear)
        .replace('{store_name}', storeName);

    const handleSubscribe = async (event: FormEvent) => {
        event.preventDefault();
        if (!newsletterEmail) return;

        setIsSubmitting(true);
        setError('');

        try {
            const response = await fetch(route('api.newsletter.subscribe'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                },
                body: JSON.stringify({
                    email: newsletterEmail,
                    store_slug: store?.slug,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setIsSubscribed(true);
                setNewsletterEmail('');

                setTimeout(() => {
                    setIsSubscribed(false);
                }, 5000);
            } else {
                setError(data.message || 'Failed to subscribe. Please try again.');
            }
        } catch {
            setError('Failed to subscribe. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <footer 
            className="border-t border-slate-200 bg-slate-50"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': `${primaryColor}1a`
            } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 pt-16 pb-10 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1.15fr]">
                    <div>
                        <Link href={generateStoreUrl('store.home', store)} className="mb-6 inline-flex items-center">
                            {logo ? (
                                <img
                                    src={getImageUrl(logo)}
                                    alt={storeName}
                                    className="h-12 sm:h-14 w-auto object-contain"
                                    onError={(event) => {
                                        (event.target as HTMLImageElement).src =
                                            `https://placehold.co/220x80/f8fafc/3b82f6?text=${encodeURIComponent(storeName)}`;
                                    }}
                                />
                            ) : (
                                <span className="text-xl font-extrabold tracking-tight text-slate-900">{storeName}</span>
                            )}
                        </Link>

                        <p className="max-w-md text-sm leading-7 text-slate-600">{description}</p>

                        <div className="mt-7 flex flex-wrap gap-3">
                            {socialLinks.map((social, index) => (
                                <a
                                    key={`${social.platform || 'social'}-${index}`}
                                    href={social.url || '#'}
                                    target={social.url ? '_blank' : '_self'}
                                    rel={social.url ? 'noopener noreferrer' : undefined}
                                    className="flex h-10 w-10 items-center justify-center rounded border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                                    aria-label={social.platform || 'social link'}
                                >
                                    <SocialIcon platform={social.platform || 'facebook'} size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 text-sm font-bold text-slate-900">{menu1Title}</h3>
                        <ul className="space-y-3">
                            {menu1Links.map((link, index) => (
                                <li key={`${link.name || 'support'}-${index}`}>
                                    <a href={link.href || '#'} className="text-sm text-slate-600 transition-colors hover:text-[var(--primary)]">
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-5 text-sm font-bold text-slate-900">{menu2Title}</h3>
                        <ul className="space-y-3">
                            {menu2Links.map((link, index) => (
                                <li key={`${link.name || 'company'}-${index}`}>
                                    <a href={link.href || '#'} className="text-sm text-slate-600 transition-colors hover:text-[var(--primary)]">
                                        {link.name}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h3 className="mb-5 text-sm font-bold text-slate-900">{content?.contact_title || 'Contact'}</h3>
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                    <MapPin className="h-4 w-4" />
                                </span>
                                <p className="text-sm leading-6 text-slate-600">{address}</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                    <Phone className="h-4 w-4" />
                                </span>
                                <a href={`tel:${phone}`} className="text-sm text-slate-600 transition-colors hover:text-[var(--primary)]">
                                    {phone}
                                </a>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                    <Mail className="h-4 w-4" />
                                </span>
                                <a href={`mailto:${email}`} className="text-sm text-slate-600 transition-colors hover:text-[var(--primary)]">
                                    {email}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 border-t border-slate-200 pt-5">
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                        <p className="text-sm text-slate-500">{copyrightText}</p>

                        <div className="w-full max-w-md lg:w-auto">
                            <form
                                onSubmit={handleSubscribe}
                                className="flex overflow-hidden rounded border border-slate-200 bg-white transition-colors focus-within:border-[var(--primary)]"
                            >
                                <input
                                    type="email"
                                    value={newsletterEmail}
                                    onChange={(event) => setNewsletterEmail(event.target.value)}
                                    placeholder="Subscribe for tech updates"
                                    className="min-h-[46px] flex-1 border-0 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-0 focus:outline-none"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex min-h-[46px] items-center justify-center bg-[var(--primary)] px-5 text-sm font-semibold text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                    aria-label="Subscribe"
                                >
                                    <Send className="h-4 w-4" />
                                </button>
                            </form>
                            {isSubscribed && <p className="mt-2 text-xs font-medium text-[var(--primary)]">Thank you for subscribing.</p>}
                            {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
