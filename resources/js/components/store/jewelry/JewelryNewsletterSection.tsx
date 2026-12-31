import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface JewelryNewsletterSectionProps {
  content?: any;
}

export default function JewelryNewsletterSection({ content }: JewelryNewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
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
    <section className="bg-[#0D3830] py-24">
      <div className="container mx-auto px-4 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-serif text-4xl text-[#EAE0CB] lg:text-5xl">
              {content?.title || 'Luxury Insider'}
            </h2>
            <p className="mt-6 max-w-md text-base font-light leading-relaxed text-[#EAE0CB]/75">
              {content?.subtitle || 'Be the first to discover new collections and exclusive events.'}
            </p>

            <div className="mt-10 divide-y divide-[#EAE0CB]/15 border-y border-[#EAE0CB]/15">
              {(content?.features || [
                { title: 'Exclusive collection previews' },
                { title: 'VIP event invitations' },
                { title: 'Personal styling consultations' }
              ]).map((feature: any, index: number) => (
                <div key={index} className="flex items-center gap-5 py-5">
                  <span className="font-serif text-xl text-[#EAE0CB]/60">{String(index + 1).padStart(2, '0')}</span>
                  <span className="text-sm font-light leading-relaxed text-[#EAE0CB]">{feature.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-[#EAE0CB]/25 bg-[#123F37] p-8 sm:p-10 lg:p-12">
            <div className="mb-8">
              <h3 className="font-serif text-3xl text-[#EAE0CB]">{content?.form_title || 'Stay Connected'}</h3>
              <p className="mt-3 text-sm font-light text-[#EAE0CB]/70">{content?.form_subtitle || 'Join our exclusive community.'}</p>
            </div>

            {isSubscribed ? (
              <div className="border border-[#EAE0CB]/25 bg-[#0D3830] p-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center bg-[#EAE0CB]">
                  <svg className="h-6 w-6 text-[#0D3830]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="mb-2 font-serif text-2xl text-[#EAE0CB]">{content?.success_title || 'Welcome to Our Elite Circle'}</h3>
                <p className="text-sm leading-relaxed text-[#EAE0CB]/70">{content?.success_text || "You've been successfully subscribed to our newsletter."}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col border border-[#EAE0CB]/25 bg-white sm:flex-row">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={content?.placeholder_text || 'Enter your email address'}
                    className="min-h-14 flex-1 border-0 bg-transparent px-5 text-sm text-[#0D3830] outline-none placeholder:text-[#0D3830]/40 focus:ring-0"
                    required
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-14 !bg-[#0D3830] px-8 text-sm font-semibold tracking-wide !text-[#EAE0CB] transition-colors duration-500 hover:!bg-[#EAE0CB] hover:!text-[#0D3830] disabled:opacity-50"
                  >
                    {isSubmitting ? 'Joining...' : (content?.button_text || 'Join Elite Circle')}
                  </button>
                </div>
                
                {error && (
                  <div className="mt-5 border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                    {error}
                  </div>
                )}
                
                <div className="mt-6">
                  <p className="text-xs leading-relaxed text-[#EAE0CB]/60">
                    {content?.privacy_text || 'Unsubscribe anytime. Privacy guaranteed.'}
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
