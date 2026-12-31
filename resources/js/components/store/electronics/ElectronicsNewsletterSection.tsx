import { usePage } from '@inertiajs/react';
import { Check, Send, Sparkles, Star, Zap } from 'lucide-react';
import { FormEvent, useState } from 'react';

interface NewsletterFeature {
    title?: string;
    description?: string;
}

interface NewsletterContent {
    title?: string;
    subtitle?: string;
    placeholder_text?: string;
    button_text?: string;
    privacy_text?: string;
    features?: NewsletterFeature[] | { value?: NewsletterFeature[] };
}

interface ElectronicsNewsletterSectionProps {
    content?: NewsletterContent;
}

interface PageProps {
    store?: {
        slug?: string;
    };
}

const fallbackFeatures: NewsletterFeature[] = [
    { title: 'Latest Releases', description: 'Be first to know about new gadgets' },
    { title: 'Exclusive Deals', description: 'Special discounts for subscribers' },
    { title: 'Expert Reviews', description: 'In-depth product analysis' },
];

const getFeatures = (content?: NewsletterContent) => {
    if (Array.isArray(content?.features)) return content.features;
    return fallbackFeatures;
};

const getFeatureIcon = (index: number) => {
    if (index === 0) return Zap;
    if (index === 1) return Sparkles;
    return Star;
};

export default function ElectronicsNewsletterSection({ content }: ElectronicsNewsletterSectionProps) {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [error, setError] = useState('');
    const { props } = usePage<PageProps>();
    const store = props.store;
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const features = Array.isArray(content?.features) ? content.features : fallbackFeatures;

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!email) return;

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
                    email,
                    store_slug: store?.slug,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setIsSubscribed(true);
                setEmail('');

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
        <section 
            className="bg-white py-16"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': `${primaryColor}1a`
            } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                    <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
                        <div className="p-6 sm:p-8 lg:p-10">
                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{content?.title || 'Tech Updates'}</h2>
                            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-600">
                                {content?.subtitle ||
                                    'Stay ahead with the latest tech news, product launches, and exclusive deals delivered to your inbox.'}
                            </p>

                            {!isSubscribed ? (
                                <form onSubmit={handleSubmit} className="mt-8">
                                    <div className="flex overflow-hidden rounded border border-slate-200 bg-white transition-colors focus-within:border-[var(--primary)] max-sm:flex-col">
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(event) => setEmail(event.target.value)}
                                            placeholder={content?.placeholder_text || 'Enter your email for tech updates'}
                                            className="min-h-[56px] flex-1 border-0 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-0 focus:outline-none"
                                            required
                                        />
                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="flex min-h-[56px] items-center justify-center bg-[var(--primary)] px-7 text-sm font-semibold whitespace-nowrap text-white transition-all hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {isSubmitting ? 'Subscribing...' : content?.button_text || 'Subscribe'}
                                            <Send className="ml-2 h-4 w-4" />
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="flex items-center gap-3 rounded border bg-[var(--primary)] bg-opacity-10 px-4 py-4 text-[var(--primary)]" style={{ borderColor: primaryColor }}>
                                    <Check className="h-5 w-5 flex-shrink-0" />
                                <p className="text-sm font-semibold">{content?.success_title || 'Successfully subscribed.'} {content?.success_text || "You'll receive the latest tech updates soon."}</p>
                                </div>
                            )}

                            {error && (
                                <div className="mt-4 rounded border border-red-200 bg-red-50 px-4 py-3">
                                    <p className="text-sm font-medium text-red-600">{error}</p>
                                </div>
                            )}

                            <p className="mt-4 text-sm text-slate-500">{content?.privacy_text || 'Unsubscribe anytime. Your privacy matters.'}</p>
                        </div>

                        <div className="flex border-t border-slate-200 bg-white p-6 sm:p-8 lg:border-t-0 lg:border-l lg:p-10">
                            <div className="grid w-full content-center gap-4">
                                {features.map((feature, index) => {
                                    const Icon = getFeatureIcon(index);

                                    return (
                                        <div key={`${feature.title || 'newsletter-feature'}-${index}`} className="flex gap-4">
                                            <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)]">
                                                <Icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-bold text-slate-900">{feature.title}</h3>
                                                <p className="mt-1 text-sm leading-6 text-slate-500">{feature.description}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
