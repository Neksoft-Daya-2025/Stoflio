import React, { useState } from 'react';
import { CheckCircle, ChevronRight } from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface NewsletterFeature {
  number?: string;
  title: string;
  description: string;
}

interface NewsletterContent {
  title?: string;
  subtitle?: string;
  placeholder_text?: string;
  button_text?: string;
  privacy_text?: string;
  success_title?: string;
  success_text?: string;
  features?: NewsletterFeature[];
}

interface CarsNewsletterSectionProps {
  content?: NewsletterContent;
}

export default function CarsNewsletterSection({ content }: CarsNewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;

  const newsletterContent = content || {};

  // Handle features data from database
const defaultFeatures: NewsletterFeature[] = [
    { number: '1', title: 'New Arrivals First', description: 'Early access to latest performance parts and exclusive releases' },
    { number: '2', title: 'Subscriber Discounts', description: 'Get special deals and promotions only for newsletter members' },
    { number: '3', title: 'Expert Updates', description: 'Pro installation tips, maintenance guides, and industry news' }
  ];

  const features: NewsletterFeature[] = Array.isArray(newsletterContent.features)
    ? newsletterContent.features
    : defaultFeatures;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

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
      setIsLoading(false);
    }
  };

  return (
    <section className="py-20 bg-[#111827]">
      <div className="container mx-auto px-4">
        
        {/* Two Column Layout - Left Form, Right Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          
          {/* Left Column - Form Section */}
          <div>
            <h2 className="text-4xl lg:text-5xl font-black text-white uppercase tracking-tight mb-4">
              {newsletterContent.title || 'Stay Updated'}
            </h2>
            <p className="text-base text-[#9CA3AF] max-w-2xl leading-relaxed mb-8">
              {newsletterContent.subtitle || 'Subscribe to get exclusive deals, new product launches, and expert automotive tips delivered to your inbox.'}
            </p>

            {/* Newsletter Form */}
            {!isSubscribed ? (
              <form onSubmit={handleSubmit}>
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Email Input */}
                  <div className="flex-1">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={newsletterContent.placeholder_text || 'Enter your email address'}
                      className="w-full px-6 py-4 bg-white border border-gray-300 text-[#111827] font-medium placeholder-gray-400 focus:outline-none focus:border-[#CC0000] transition-colors rounded-none"
                      required
                    />
                  </div>

                  {/* Subscribe Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-8 py-4 !bg-[#CC0000] !hover:bg-[#A30000] text-white font-bold text-sm tracking-[0.1em] uppercase transition-colors rounded-none flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        <span className="hidden sm:inline">SUBSCRIBING</span>
                      </>
                    ) : (
                      <>
                        <span>{newsletterContent.button_text || 'SUBSCRIBE NOW'}</span>
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" strokeWidth={3} />
                      </>
                    )}
                  </button>
                </div>

                {/* Error Message */}
                {error && (
                  <p className="text-red-400 text-sm mt-3">{error}</p>
                )}

                {/* Privacy Text */}
                <p className="text-xs text-[#9CA3AF] mt-4">
                  {newsletterContent.privacy_text || 'We respect your privacy. Unsubscribe anytime.'}
                </p>
              </form>
            ) : (
              <div>
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-6 rounded-none">
                  <div className="flex items-center gap-4">
                    <CheckCircle className="w-10 h-10 text-green-500 shrink-0" strokeWidth={2} />
                    <div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tight mb-1">{newsletterContent.success_title || 'Successfully Subscribed!'}</h3>
                      <p className="text-sm text-[#9CA3AF]">{newsletterContent.success_text || 'Check your inbox for exclusive deals and updates.'}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Features Grid */}
          <div className="flex flex-col gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group bg-white/5 hover:bg-white/10 border border-white/10 p-6 transition-colors duration-300 rounded-none"
              >
                <div className="flex items-start gap-4">
                  {/* Number Box */}
                  <div className="shrink-0">
                    <div className="w-12 h-12 bg-[#CC0000] flex items-center justify-center rounded-none">
                      <span className="text-white text-lg font-black">
                        {feature.number || (index + 1)}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-base font-black text-white uppercase tracking-tight mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-[#9CA3AF] leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
