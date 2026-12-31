import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface BabyKidsNewsletterSectionProps {
  content?: any;
  storeContent?: any;
}

export default function BabyKidsNewsletterSection({ content, storeContent }: BabyKidsNewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;
  const primaryColor = (storeContent || (props as any).storeContent)?.theme_colors?.primary || '#917EAD';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
        body: JSON.stringify({ email, store_slug: store?.slug }),
      });
      const data = await response.json();
      if (data.success) {
        setIsSubscribed(true);
        setEmail('');
        setTimeout(() => setIsSubscribed(false), 5000);
      } else {
        setError(data.message || 'Failed to subscribe. Please try again.');
      }
    } catch {
      setError('Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const benefits = Array.isArray(content?.benefits) ? content.benefits : [
    { title: 'New arrivals first',  subtitle: 'Be the first to discover new collections.' },
    { title: 'Exclusive offers',    subtitle: 'Members-only discounts and promotions.' },
    { title: 'Free shipping perks', subtitle: 'Special delivery events for subscribers.' },
  ];

  return (
    <section
      className="py-20 lg:py-28 bg-[#EFECF3]"
      style={{ '--primary': primaryColor } as React.CSSProperties}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 max-w-[1400px]">

        <div className="overflow-hidden rounded-3xl border border-[#EAE4F2] bg-white shadow-[0_4px_40px_rgba(44,74,82,0.05)] lg:grid lg:grid-cols-[1.1fr_0.9fr]">

          {/* LEFT: Content Panel */}
          <div className="p-8 sm:p-10 lg:p-16">
            <h2 className="text-4xl sm:text-5xl font-extrabold text-[#342A45] leading-[1.15] tracking-tight mb-5">
              {content?.title || 'Little ones deserve the best'}
            </h2>
            <p className="text-base sm:text-lg text-[#837398] leading-relaxed font-medium mb-10 max-w-md">
              {content?.subtitle || 'Join our newsletter and be the first to know about new arrivals, exclusive deals, and parenting inspiration.'}
            </p>

            <div className="flex flex-col gap-3">
              {benefits.map((benefit: any, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] flex-shrink-0"></div>
                  <p className="text-sm font-medium text-[#342A45] flex items-center gap-2">
                    <span className="font-extrabold">{benefit.title}</span>
                    <svg className="w-3.5 h-3.5 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                    <span className="text-[#837398]">{benefit.subtitle}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: Form Panel */}
          <div className="bg-[var(--primary)] p-8 sm:p-10 lg:p-16 flex flex-col justify-center">

            {isSubscribed ? (
              <div className="flex flex-col items-center justify-center text-center py-8">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mb-6">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="text-2xl font-extrabold text-white mb-3">
                  {content?.success_title || 'Welcome to the family!'}
                </h3>
                <p className="text-base font-medium leading-relaxed text-white/70">
                  {content?.success_text || 'You are all set. Check your inbox for a warm welcome.'}
                </p>
              </div>
            ) : (
              <>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-3 leading-tight">
                  {content?.form_title || 'Stay in the loop'}
                </h3>
                <p className="text-sm text-white/70 font-medium leading-relaxed mb-8">
                  {content?.form_subtitle || "Enter your email and we'll take care of the rest."}
                </p>

                <form onSubmit={handleSubmit} className="w-full">
                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-0 bg-white/10 border border-white/20 rounded-2xl p-1.5">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={content?.placeholder_text || 'Your email address'}
                      required
                      className="flex-1 bg-transparent px-4 py-3 text-white placeholder-white/50 outline-none text-sm font-medium min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="shrink-0 !bg-white !text-[var(--primary)] px-6 py-3 rounded-xl font-bold text-sm hover:!bg-[#EAE4F2] transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {isSubmitting ? 'Subscribing...' : (content?.button_text || 'Subscribe')}
                    </button>
                  </div>

                  {error && (
                    <div className="mt-4 bg-red-500/20 border border-red-400/30 rounded-2xl px-4 py-3 text-sm text-red-200 font-medium">
                      {error}
                    </div>
                  )}
                </form>

                <p className="mt-6 text-xs text-white/50 font-medium">
                  {content?.privacy_text || 'No spam, ever. Unsubscribe any time.'}
                </p>
              </>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
