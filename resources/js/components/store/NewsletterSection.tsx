import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';

interface NewsletterSectionProps {
  title?: string;
  subtitle?: string;
  buttonText?: string;
  content?: any;
}

export default function NewsletterSection({
  title = "Join Our Newsletter",
  subtitle = "Subscribe to receive updates on new products, special offers, and decorating tips.",
  buttonText = "Subscribe",
  content
}: NewsletterSectionProps) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { props } = usePage();
  const store = props.store;
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setIsLoading(false);
    }
  };

  return (
    <section className="py-24 bg-gray-50 border-t border-gray-100">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 mb-4">{content?.title || title}</h2>
          <p className="text-gray-500 mb-10 text-lg">{content?.subtitle || subtitle}</p>
          
          {isSubmitted ? (
            <div className="bg-white p-8 border border-gray-200 animate-fade-in">
              <h3 className="text-xl font-bold mb-2 text-gray-900">{content?.success_title || 'Thank You!'}</h3>
              <p className="text-gray-600">{content?.success_text || "You've been successfully subscribed to our newsletter."}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-0">
              <div className="flex-grow">
                <input 
                  type="email" 
                  placeholder={content?.placeholder_text || "Your email address"} 
                  className="w-full px-6 py-4 text-gray-900 bg-white border border-gray-300 focus:outline-none focus:ring-1 focus:ring-gray-900 focus:border-gray-900 rounded-none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit"
                disabled={isLoading}
                className="!bg-gray-900 text-white px-10 py-4 font-semibold uppercase tracking-wider hover:!bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed rounded-none"
              >
                {isLoading ? 'Subscribing...' : (content?.button_text || buttonText)}
              </button>
            </form>
          )}
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm border border-red-100">
              {error}
            </div>
          )}
          
          <div className="mt-6 flex justify-center text-sm">
            <span className="text-gray-500 uppercase tracking-widest">{content?.privacy_text || 'No spam, ever'}</span>
          </div>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </section>
  );
}