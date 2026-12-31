import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface WatchesNewsletterSectionProps {
  content?: any;
}

export default function WatchesNewsletterSection({ content }: WatchesNewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;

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
        setIsSubmitted(true);
        setEmail('');

        setTimeout(() => {
          setIsSubmitted(false);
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
    <section className="relative overflow-hidden bg-[#0A192F] py-24 lg:py-28">
      <div className="absolute left-0 top-0 hidden h-full w-[18%] border-r border-white/10 lg:block"></div>
      <div className="absolute bottom-0 right-0 h-[1px] w-full bg-[#C39F6F]/30"></div>

      <div className="container relative z-10 mx-auto px-4 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.86fr)_minmax(420px,0.64fr)] lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-4">
              <div className="h-[2px] w-8 bg-[#C39F6F]"></div>
              <span className="text-xs font-bold tracking-[0.2em] uppercase text-[#C39F6F]">
                {content?.badge_text || 'Collector Updates'}
              </span>
            </div>
            <h2 className="font-serif text-4xl tracking-tight text-white md:text-5xl">
              {content?.title || 'Timekeeper\'s Circle'}
            </h2>
            <p className="mt-5 max-w-xl text-base font-light leading-8 text-[#B8C2CF]">
              {content?.subtitle || 'Join our exclusive community for early access to new releases, collector insights, and horological expertise.'}
            </p>
          </div>

          {isSubmitted ? (
            <div className="rounded-sm border border-white/10 bg-white p-7 shadow-2xl shadow-black/20">
              <div className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-sm bg-[#C39F6F]">
                  <svg className="h-6 w-6 text-[#0A192F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-serif text-3xl text-[#0A192F]">{content?.success_title || 'Thank you'}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#475569]">{content?.success_text || "You've joined our exclusive timekeeper's circle."}</p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="relative rounded-sm border border-[#C39F6F]/30 bg-[#C39F6F] p-5 shadow-2xl shadow-black/20 sm:p-6">
              <div className="flex flex-col gap-0 overflow-hidden rounded-sm border border-[#0A192F]/15 bg-white sm:flex-row">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={content?.placeholder_text || 'Enter your email for exclusive updates'}
                  className="min-h-[58px] flex-1 border-0 bg-white px-5 text-sm font-light text-[#0A192F] placeholder-[#64748B] outline-none transition-colors duration-300 focus:bg-[#F0F4F8]"
                  required
                  disabled={isSubmitting}
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[58px] border-t border-[#0A192F]/15 !bg-[#0A192F] px-8 text-xs font-bold tracking-[0.2em] uppercase !text-white transition-colors duration-300 hover:!bg-white hover:!text-[#0A192F] disabled:!bg-[#94A3B8] sm:min-w-[172px] sm:border-l sm:border-t-0"
                >
                  {isSubmitting ? 'Joining...' : (content?.button_text || 'Join Circle')}
                </button>
              </div>
              {error && (
                <div className="mt-4 border border-red-200 bg-red-50 p-3 text-sm font-light text-red-600">
                  {error}
                </div>
              )}
              <p className="mt-5 text-sm font-light text-[#0A192F]/75">
                {content?.privacy_text || 'Unsubscribe anytime. Your time, your choice.'}
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
