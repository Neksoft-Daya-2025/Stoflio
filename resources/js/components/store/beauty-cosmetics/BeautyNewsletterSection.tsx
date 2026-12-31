import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface BeautyNewsletterSectionProps {
  content?: any;
}

function BeautyNewsletterSection({ content }: BeautyNewsletterSectionProps) {
  const { props } = usePage();
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');
  const store = (props as any).store;
  const benefits = Array.isArray(content?.benefits) ? content.benefits : [
    { title: 'Exclusive Offers', description: 'Member-only discounts & early access' },
    { title: 'Beauty Tips', description: 'Weekly tutorials & expert advice' },
    { title: 'New Arrivals', description: 'First to know about latest products' }
  ];
  const privacyFeatures = Array.isArray(content?.privacy_features) ? content.privacy_features : [
    { text: 'No spam' },
    { text: 'Unsubscribe anytime' },
    { text: 'Privacy-first updates' }
  ];

  const cleanText = (value: string) => value?.replace(/[^\p{L}\p{N}\p{P}\p{Zs}]/gu, '').trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
          email: email,
          store_slug: store?.slug
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setIsSubscribed(true);
        setEmail('');
        
        // Reset the success message after 5 seconds
        setTimeout(() => {
          setIsSubscribed(false);
        }, 5000);
      } else {
        setError(data.message || 'Failed to subscribe. Please try again.');
      }
    } catch (error) {
      setError('Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-[#FFFAFA] py-24" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <h2 className="font-serif text-4xl leading-tight text-gray-900 md:text-5xl">
              {content?.title || 'Join Our Beauty Community'}
            </h2>

            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-gray-500">
              {content?.subtitle || 'Be the first to discover new products, get exclusive beauty tips, and enjoy member-only discounts.'}
            </p>

            {content?.highlight_text && (
              <p className="mt-4 text-sm font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
                {cleanText(content.highlight_text)}
              </p>
            )}
          </div>
        </div>

        <div className="max-w-4xl">
            {isSubscribed ? (
              <div className="border-y border-[var(--primary-light)] bg-white/70 px-6 py-7">
                <h3 className="font-serif text-2xl text-gray-900">{content?.success_title || 'Welcome to Our Beauty Community'}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{content?.success_text || "You've been successfully subscribed to our newsletter."}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col gap-4 border-b-2 border-[var(--primary-light)] pb-3 transition-colors focus-within:border-[var(--primary)] sm:flex-row sm:items-center">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={content?.placeholder_text || 'Enter your email for beauty updates'}
                    className="min-w-0 flex-1 border-0 bg-transparent px-0 py-3 text-base text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-[var(--primary)] px-7 py-3.5 text-sm font-bold uppercase tracking-widest !text-white transition-all duration-300 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSubmitting ? 'Joining...' : content?.button_text || 'Join Community'}
                  </button>
                </div>
                {error && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </div>
                )}
              </form>
            )}
          </div>

        <div className="mt-6 flex max-w-3xl flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-500">
            {privacyFeatures.map((feature: string, index: number) => (
              <React.Fragment key={index}>
                {index > 0 && <span className="h-1 w-1 rounded-full bg-[var(--primary-light)]"></span>}
                <span>{cleanText(feature.text || feature)}</span>
              </React.Fragment>
            ))}
          </div>

        {Array.isArray(benefits) && benefits.length > 0 && (
          <div className="mt-12 border-t border-[var(--primary-light)] pt-9">
            <div className="grid gap-7 md:grid-cols-3">
              {benefits.map((benefit: any, index: number) => (
                <div key={index} className="relative pr-6 md:pr-8">
                  {index > 0 && (
                    <span className="absolute -left-4 top-1 hidden h-12 w-px bg-[var(--primary-light)] md:block"></span>
                  )}
                  <h3 className="font-serif text-2xl text-gray-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-gray-500">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default BeautyNewsletterSection;
