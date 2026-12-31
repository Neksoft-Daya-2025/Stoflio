import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface PerfumeNewsletterSectionProps {
  content?: any;
}

export default function PerfumeNewsletterSection({ content }: PerfumeNewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;
  const storeContent = (props as any).storeContent;

  // Theme Colors
  const primaryColor = storeContent?.theme_colors?.primary || '#B5603E';
  const secondaryLightColor = '#F5EDE6'; // Secondary light cream color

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
        body: JSON.stringify({
          email: email,
          store_slug: store?.slug
        })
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
    } catch (error) {
      setError('Failed to subscribe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get data from JSON
  const stats = Array.isArray(content?.stats) ? content.stats : [
    { number: '500+', label: 'Premium Scents' },
    { number: '50+', label: 'Luxury Brands' }
  ];

  const benefits = Array.isArray(content?.benefits) ? content.benefits : [
    { text: 'Early access to new releases' },
    { text: 'Exclusive member discounts' },
    { text: 'Personalized recommendations' }
  ];

  return (
    <section 
      className="relative py-24 lg:py-32 bg-[var(--primary)] overflow-hidden"
      style={{ '--primary': primaryColor, '--secondary-light': secondaryLightColor } as any}
    >
      {/* Subtle Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{ 
          backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(255,255,255,0.2) 0%, transparent 50%)'
        }}></div>
      </div>

      <div className="relative z-10 w-full px-8 sm:px-16 lg:px-20 xl:px-28">
        <div className="max-w-[1400px] mx-auto">

          {/* Top Content - Center Aligned */}
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif text-[var(--secondary-light)] mb-6">
              {content?.title || 'Scent Society'}
            </h2>
            <p className="text-lg text-[var(--secondary-light)]/80 font-light leading-relaxed max-w-2xl mx-auto">
              {content?.subtitle || 'Join our exclusive community and be the first to discover new arrivals, limited editions, and receive personalized fragrance recommendations.'}
            </p>
          </div>

          {/* Main Grid: Stats + Form + Benefits - Equal Height */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">

            {/* LEFT: Stats Cards (2 cards stacked) - Equal Height */}
            <div className="lg:col-span-3 flex flex-col gap-5">
              {stats.map((stat: any, index: number) => (
                <div 
                  key={index}
                  className="flex-1 bg-white/10 backdrop-blur-sm border border-[var(--secondary-light)]/20 p-6 rounded-sm text-center hover:bg-white/15 transition-all duration-500 flex flex-col items-center justify-center"
                >
                  <div className="text-4xl font-serif text-[var(--secondary-light)] mb-2">
                    {stat.number}
                  </div>
                  <div className="text-xs font-light tracking-wide uppercase text-[var(--secondary-light)]/70">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            {/* CENTER: Newsletter Form (Main Focus) - Equal Height with Secondary Light BG */}
            <div className="lg:col-span-6">
              {isSubscribed ? (
                <div className="h-full bg-[var(--secondary-light)] p-10 lg:p-14 rounded-sm flex flex-col items-center justify-center text-center border border-[var(--primary)]/10">
                  <div className="w-20 h-20 bg-[var(--primary)] rounded-sm flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-[var(--secondary-light)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-serif text-3xl lg:text-4xl text-[#1A1A1A] mb-4">
                    {content?.success_title || 'Welcome to Scent Society!'}
                  </h3>
                  <p className="text-base text-gray-600 font-light leading-relaxed">
                    {content?.success_text || 'You\'ve successfully subscribed. Check your inbox for exclusive fragrance updates.'}
                  </p>
                </div>
              ) : (
                <div className="h-full bg-[var(--secondary-light)] p-8 lg:p-12 rounded-sm border border-[var(--primary)]/10 flex flex-col justify-center">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Input + Button - Horizontal Layout */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Email Input */}
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={content?.placeholder_text || 'Enter your email for fragrance updates'}
                        className="w-full min-w-0 flex-1 px-5 sm:px-6 py-4 bg-white border-2 border-[var(--primary)]/20 text-[#1A1A1A] placeholder-gray-400 rounded-sm focus:outline-none focus:border-[var(--primary)] transition-all duration-300 text-sm sm:text-base"
                        required
                        disabled={isSubmitting}
                      />

                      {/* Submit Button - Same as Hero Primary Button with !important */}
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto px-8 py-4 rounded-sm font-bold text-[11px] tracking-[0.15em] uppercase border transition-all duration-500 !bg-[var(--primary)] !text-white !border-[var(--primary)] hover:!bg-transparent hover:!text-[var(--primary)] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg whitespace-nowrap"
                      >
                        {isSubmitting ? 'Joining...' : (content?.button_text || 'Join Society')}
                      </button>
                    </div>

                    {/* Error Message */}
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-sm text-sm">
                        {error}
                      </div>
                    )}
                  </form>

                  {/* Privacy Text - Horizontal with form */}
                  <p className="mt-6 text-xs text-gray-500 font-light text-center leading-relaxed">
                    {content?.privacy_text || 'Unsubscribe anytime. Your privacy is our priority.'}
                  </p>
                </div>
              )}
            </div>

            {/* RIGHT: Benefits List - Equal Height */}
            <div className="lg:col-span-3 bg-white/10 backdrop-blur-sm border border-[var(--secondary-light)]/20 p-6 rounded-sm flex flex-col justify-center">
              <h4 className="font-serif text-2xl text-[var(--secondary-light)] mb-6">
                {content?.benefits_title || 'Member Benefits'}
              </h4>
              <div className="space-y-5">
                {benefits.map((benefit: any, index: number) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1 w-1.5 h-1.5 rounded-sm bg-[#E8825A] flex-shrink-0"></div>
                    <p className="text-sm text-[var(--secondary-light)]/90 font-light leading-relaxed">
                      {benefit.text || benefit}
                    </p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}