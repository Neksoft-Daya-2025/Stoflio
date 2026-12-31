import { usePage } from '@inertiajs/react';
import React, { useState } from 'react';

interface FashionNewsletterSectionProps {
    content?: any;
}

export default function FashionNewsletterSection({ content }: FashionNewsletterSectionProps) {
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [error, setError] = useState('');
    const { props } = usePage();
    const store = props.store;

    // Theme Colors
    const primaryColor = '#9A3B52'; // Vibrant Berry / Rose
    const bgDark = '#4A2A33'; // Soft Plum Dark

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
                    store_slug: store?.slug,
                }),
            });

            const data = await response.json();

            if (data.success) {
                setIsSubmitted(true);
                setEmail('');

                // Reset the success message after 5 seconds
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
        <section className="relative overflow-hidden py-20 lg:py-32 bg-[#9A3B52]">
            {/* Background Pattern - subtle noise/texture could go here, keeping the minimal clean look */}
            <div className="absolute inset-0 opacity-10">
                <div
                    className="absolute inset-0"
                    style={{ background: 'radial-gradient(circle at center, rgba(255,255,255,0.15) 0%, transparent 70%)' }}
                ></div>
            </div>

            <div className="relative z-10 container mx-auto max-w-[1400px] px-4 lg:px-8">
                <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
                    {/* Title */}
                    <div className="mb-4 h-1 w-16 rounded-full bg-white/60 mx-auto"></div>
                    <h2 className="mb-6 text-4xl font-light tracking-tight text-white md:text-5xl">{content?.title || 'The Style Insider'}</h2>

                    {/* Subtitle */}
                    <p className="mx-auto mb-12 max-w-xl text-lg leading-relaxed font-light text-white/80">
                        {content?.subtitle || 'Be the first to know about new arrivals, exclusive sales, and styling tips from our fashion experts.'}
                    </p>

                    {/* Newsletter Form */}
                    {isSubmitted ? (
                        <div className="mx-auto mb-8 w-full max-w-md rounded-[2rem] border border-white/20 bg-white/10 p-8 shadow-xl backdrop-blur-md">
                            <div className="flex flex-col items-center text-center">
                                <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
                                    <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                        <h3 className="mb-3 text-2xl font-light text-white">{content?.success_title || 'Thank You!'}</h3>
                                <p className="text-lg font-light text-white/80">{content?.success_text || "You've been successfully subscribed to our newsletter."}</p>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="mx-auto mb-8 w-full max-w-xl">
                            <div className="flex flex-col gap-4 sm:flex-row">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={content?.placeholder_text || 'Enter your email for style updates'}
                                    className="flex-1 rounded-full border border-white/30 bg-white/10 px-8 py-4 text-white placeholder-white/60 backdrop-blur-md transition-all focus:border-white/60 focus:bg-white/20 focus:outline-none"
                                    required
                                />
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center justify-center rounded-full !border-2 !border-white !bg-transparent px-8 py-4 text-sm font-medium whitespace-nowrap !text-white transition-all duration-300 hover:!bg-white hover:!text-[#9A3B52] disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Joining...' : content?.button_text || 'Join Now'}
                                </button>
                            </div>
                            {error && (
                                <div className="mt-6 rounded-full border border-red-400/30 bg-red-500/20 p-4 text-sm font-light text-red-200 backdrop-blur-sm">
                                    {error}
                                </div>
                            )}
                        </form>
                    )}

                    {/* Privacy Text */}
                    <p className="mt-2 text-sm font-light text-white/50">
                        {content?.privacy_text || 'Unsubscribe anytime. Your style, your choice.'}
                    </p>
                </div>
            </div>
        </section>
    );
}
