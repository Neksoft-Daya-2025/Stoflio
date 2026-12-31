import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface FashionHeroSectionProps {
    content?: any;
}

export default function FashionHeroSection({ content }: FashionHeroSectionProps) {
    const { props } = usePage();
    const store = props.store;
    const [isVisible, setIsVisible] = useState(false);

    // Theme Colors
    const primaryColor = '#9A3B52'; // Vibrant Berry / Rose (lighter to avoid looking blackish)
    const textDark = '#4A2A33'; // Softer plum for headings

    useEffect(() => {
        setIsVisible(true);
    }, []);

    return (
        <section className="relative w-full overflow-hidden bg-[#FCFAF8]">
            <div className="flex min-h-[85vh] w-full flex-col items-center justify-between py-12 lg:flex-row lg:py-0">
                {/* Left Content Area */}
                <div className="relative z-10 order-2 flex w-full flex-col justify-center py-12 pr-6 pl-6 sm:pr-12 sm:pl-12 lg:order-1 lg:w-1/2 lg:py-24 lg:pr-16 lg:pl-[8%] xl:pl-[12%] 2xl:pl-[15%]">
                    <div className="mx-auto w-full max-w-xl lg:mx-0">
                        {/* Badge */}
                        <div
                            className={`mb-8 flex items-center gap-4 transition-all duration-1000 ease-out ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-8 opacity-0'}`}
                        >
                            <div className="h-px w-8" style={{ backgroundColor: primaryColor }}></div>
                            <span className="text-sm font-medium" style={{ color: primaryColor }}>
                                {content?.badge_text || 'New arrivals'}
                            </span>
                        </div>

                        {/* Title */}
                        <h1
                            className={`mb-6 transform text-5xl leading-[1.1] font-light tracking-tight transition-all delay-300 duration-1000 ease-out md:text-6xl lg:text-7xl ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                            style={{ color: textDark }}
                        >
                            {content?.title || 'The Art of Dressing'}
                        </h1>

                        {/* Description */}
                        <p
                            className={`mb-10 transform text-lg leading-relaxed font-light text-gray-500 transition-all delay-500 duration-1000 ease-out md:text-xl ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                        >
                            {content?.subtitle || 'Explore our latest collection featuring refined silhouettes and uncompromising quality.'}
                        </p>

                        {/* Buttons - Pill shaped */}
                        <div
                            className={`flex transform flex-col gap-4 transition-all delay-700 duration-1000 ease-out sm:flex-row ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                        >
                            <a
                                href={
                                    content?.button_link ? `${props.baseUrl || ''}${content.button_link}` : generateStoreUrl('store.products', store)
                                }
                                className="inline-flex items-center justify-center rounded-full bg-[#9A3B52] px-8 py-4 text-sm text-white transition-colors duration-300 hover:bg-[#7D2E41]"
                            >
                                {content?.button_text || 'Shop collection'}
                            </a>
                            <a
                                href={content?.secondary_button_link ? `${props.baseUrl || ''}${content.secondary_button_link}` : '/lookbook'}
                                className="inline-flex items-center justify-center rounded-full border-2 border-[#9A3B52] bg-transparent px-8 py-4 text-sm text-[#9A3B52] transition-all duration-300 hover:bg-[#9A3B52] hover:text-white"
                            >
                                {content?.secondary_button_text || 'View lookbook'}
                            </a>
                        </div>

                        {/* Info Boxes */}
                        <div
                            className={`mt-16 grid transform grid-cols-1 gap-8 border-t border-rose-100 pt-10 transition-all delay-1000 duration-1000 ease-out sm:grid-cols-3 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}
                        >
                            {(
                                content?.info_boxes || [
                                    { icon: 'truck', title: 'Complimentary shipping', description: 'On all orders over $200' },
                                    { icon: 'refresh-cw', title: 'Bespoke returns', description: 'Within 30 days of purchase' },
                                    { icon: 'award', title: 'Premium Quality', description: 'Curated designer pieces' },
                                ]
                            )
                                .map((box, index) => (
                                    <div key={index} className="flex gap-4">
                                        <div className="mt-1 flex-shrink-0" style={{ color: primaryColor }}>
                                            {box.icon === 'truck' && (
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="1.5"
                                                        d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                                                    />
                                                </svg>
                                            )}
                                            {box.icon === 'refresh-cw' && (
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="1.5"
                                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                                    />
                                                </svg>
                                            )}
                                            {box.icon === 'award' && (
                                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="1.5"
                                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                                    />
                                                </svg>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="mb-1 text-sm font-medium" style={{ color: textDark }}>
                                                {box.title}
                                            </h3>
                                            <p className="text-sm leading-relaxed font-light text-gray-500">{box.description}</p>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>

                {/* Right Image Area - Bleeding off the right edge, curves only on left */}
                <div className="order-1 flex w-full items-center justify-end py-8 pl-6 sm:pl-12 lg:order-2 lg:w-1/2 lg:py-12 lg:pl-8">
                    <div className="relative h-[50vh] w-full overflow-hidden rounded-l-[3rem] rounded-r-none shadow-[-15px_0_30px_-10px_rgba(92,32,50,0.15)] lg:h-[80vh]">
                        <img
                            src={getImageUrl(content?.image || '/storage/media/36/home-banner-fashion.png')}
                            alt="Fashion Collection"
                            className="h-full w-full object-cover object-top"
                            onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://placehold.co/1000x1200/e5e5e5/5c2032?text=Fashion+Editorial';
                            }}
                        />
                        {/* Subtle inner shadow overlay for premium feel */}
                        <div className="pointer-events-none absolute inset-0 rounded-l-[3rem] border-y border-l border-black/5"></div>
                    </div>
                </div>
            </div>
        </section>
    );
}
