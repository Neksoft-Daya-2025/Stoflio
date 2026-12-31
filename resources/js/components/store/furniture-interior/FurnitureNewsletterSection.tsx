import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface FurnitureNewsletterSectionProps {
  content?: any;
}

const FurnitureNewsletterSection: React.FC<FurnitureNewsletterSectionProps> = ({ content }) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;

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
    <section className="bg-[#F5F2EC] py-16 lg:py-20">
      <div className="container mx-auto px-6 lg:px-12">
        <div className="overflow-hidden rounded-2xl border border-[#2C2A28]/10 bg-white">
          <div className="grid min-w-0 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="min-w-0 p-5 sm:p-8 lg:p-14">
              <h2 className="max-w-2xl break-words hyphens-none font-serif text-3xl leading-[1.1] text-[#2C2A28] sm:text-4xl lg:text-6xl">
                {content?.title || 'Wooden Craft Stories'}
              </h2>
              <p className="mt-6 max-w-xl break-words hyphens-none text-base font-light leading-relaxed text-[#2C2A28]/60 sm:text-lg">
                {content?.subtitle || 'Join our community of furniture lovers and get exclusive access to new collections, design tips, and artisan stories.'}
              </p>

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {(Array.isArray(content?.benefits) ? content.benefits : [
                  { text: 'New handcrafted arrivals' },
                  { text: 'Design tips & inspiration' },
                  { text: 'Exclusive member offers' }
                ]).map((benefit, index) => (
                  <div key={index} className="border-l border-[#9A7E64]/35 pl-4">
                    <span className="break-words hyphens-none text-sm font-light leading-relaxed text-[#2C2A28]/60">{benefit.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0 bg-[#2C2A28] p-5 sm:p-8 lg:p-14">
              <div className="flex h-full items-center">
                {!isSubscribed ? (
                  <form onSubmit={handleSubmit} className="w-full">
                    <label className="mb-4 block font-serif text-2xl lg:text-3xl text-[#F5F2EC]">
                      {content?.form_title || 'Stay connected'}
                    </label>
                    <p className="mb-7 text-sm font-light leading-relaxed text-[#F5F2EC]/55">
                      {content?.form_subtitle || 'Receive refined room ideas and collection updates.'}
                    </p>

                    <div className="flex min-w-0 flex-col gap-3 rounded-[1.5rem] border border-[#F5F2EC]/15 bg-[#F5F2EC]/8 p-2 sm:flex-row sm:items-center sm:gap-0 sm:rounded-full sm:p-1">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={content?.placeholder_text || 'your@email.com'}
                        className="min-h-[50px] w-full min-w-0 flex-1 rounded-full border-0 bg-transparent px-5 text-[#F5F2EC] outline-none placeholder:text-[#F5F2EC]/35 focus:ring-0 sm:px-6"
                        required
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="min-h-[50px] w-full shrink-0 rounded-full !bg-[#9A7E64] px-5 text-sm font-medium text-white transition-colors duration-500 hover:!bg-[#F5F2EC] hover:text-[#2C2A28] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-9"
                      >
                        {isSubmitting ? (
                          <span>Joining...</span>
                        ) : (
                          <>
                            <span className="sm:hidden">{content?.button_text_mobile || 'Join'}</span>
                            <span className="hidden sm:inline">{content?.button_text || 'Join Community'}</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="mt-6 text-center text-sm font-light text-[#F5F2EC]/50 sm:text-left">
                      <p>{content?.privacy_text || 'Unsubscribe anytime. Your privacy is protected.'}</p>
                    </div>

                    {error && (
                      <div className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        {error}
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="py-8">
                    <div className="mb-6 h-px w-20 bg-[#9A7E64]"></div>
                    <h3 className="mb-4 break-words font-serif text-3xl text-[#F5F2EC] sm:text-4xl">{content?.success_title || 'Welcome inside'}</h3>
                    <p className="max-w-md break-words text-[#F5F2EC]/60">
                      {content?.success_text || "You're now part of our wooden craft community. Check your inbox!"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FurnitureNewsletterSection;
