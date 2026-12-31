import { getImageUrl } from '@/utils/image-helper';
import { generateStoreUrl } from '@/utils/store-url-helper';
import { usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

interface HeroInfoBox {
    icon?: string;
    title: string;
    description: string;
}

interface ElectronicsHeroSectionProps {
    content?: {
        badge_text?: string;
        title?: string;
        subtitle?: string;
        button_text?: string;
        button_link?: string;
        secondary_button_text?: string;
        secondary_button_link?: string;
        image?: string;
        info_boxes?: HeroInfoBox[];
    };
}

interface PageProps {
    store?: {
        id?: number;
        slug?: string;
        theme?: string;
    };
    baseUrl?: string;
}

export default function ElectronicsHeroSection({ content }: ElectronicsHeroSectionProps) {
    const { props } = usePage<PageProps>();
    const store = props.store;
    const storeContent = (props as any).storeContent;
    const [isVisible, setIsVisible] = useState(false);

    // Theme Colors
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const primaryLightColor = storeContent?.theme_colors?.primary_light || '#EFF6FF';

    useEffect(() => {
        setIsVisible(true);
    }, []);

    return (
        <section 
            className="bg-slate-50"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': primaryLightColor 
            } as React.CSSProperties}
        >
            <div className="relative h-[600px] w-full overflow-hidden lg:h-[700px]">
                <div className="absolute inset-0 z-0">
                    <img
                        src={getImageUrl(content?.image || '/storage/media/79/home-banner-electronics.png')}
                        alt="Electronics Hero"
                        className="h-full w-full object-cover object-center"
                        onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://placehold.co/1920x1080/e2e8f0/475569?text=Electronics+Store';
                        }}
                    />
                    <div className="absolute inset-0 bg-slate-900/45 lg:hidden"></div>
                </div>

                <div className="relative z-10 container mx-auto flex h-full items-center px-4 lg:px-8">
                    <div
                        className={`w-full max-w-xl rounded-lg bg-white/95 p-8 shadow-2xl backdrop-blur-sm transition-all duration-1000 ease-out lg:w-1/2 lg:p-12 ${
                            isVisible ? 'translate-x-0 opacity-100' : '-translate-x-12 opacity-0'
                        }`}
                    >
                        {content?.badge_text && (
                            <div className="mb-4">
                                <span className="inline-block rounded bg-[var(--primary-light)] px-3 py-1 text-xs font-bold tracking-widest text-[var(--primary)]">
                                    {content.badge_text}
                                </span>
                            </div>
                        )}

                        <h1 className="mb-6 text-4xl leading-[1.1] font-extrabold tracking-tight text-slate-900 lg:text-6xl">
                            {content?.title || 'Power Your Digital Life'}
                        </h1>

                        <p className="mb-8 text-lg leading-relaxed text-slate-600">
                            {content?.subtitle ||
                                'Discover cutting-edge electronics and innovative gadgets that enhance your productivity and entertainment experience.'}
                        </p>

                        <div className="flex flex-col gap-4 sm:flex-row">
                            <a
                                href={
                                    content?.button_link ? `${props.baseUrl || ''}${content.button_link}` : generateStoreUrl('store.products', store)
                                }
                                className="rounded bg-[var(--primary)] px-8 py-3.5 text-center font-semibold text-white shadow-lg transition-all duration-200 hover:opacity-90 hover:shadow-xl"
                            >
                                {content?.button_text || 'Shop Tech'}
                            </a>
                            <a
                                href={content?.secondary_button_link ? `${props.baseUrl || ''}${content.secondary_button_link}` : '/catalog'}
                                className="rounded border border-slate-300 bg-white px-8 py-3.5 text-center font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-50"
                            >
                                {content?.secondary_button_text || 'View Catalog'}
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            <div className="border-b border-slate-200 bg-white">
                <div className="container mx-auto px-4 lg:px-8">
                    <div
                        className={`grid grid-cols-1 gap-0 transition-all delay-300 duration-1000 ease-out md:grid-cols-3 ${
                            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
                        }`}
                    >
                        {(content?.info_boxes || []).map((box, index) => (
                            <div key={index} className={`flex items-center p-6 lg:p-8 ${index !== 2 ? 'border-slate-200 md:border-r' : ''}`}>
                                <div className="mr-4 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[var(--primary-light)] text-[var(--primary)]">
                                    {box.icon === 'zap' && (
                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                    )}
                                    {box.icon === 'shield' && (
                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                                            />
                                        </svg>
                                    )}
                                    {box.icon === 'cpu' && (
                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m14-6h2m-2 6h2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"
                                            />
                                        </svg>
                                    )}
                                    {box.icon !== 'zap' && box.icon !== 'shield' && box.icon !== 'cpu' && (
                                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                        </svg>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">{box.title}</h3>
                                    <p className="mt-0.5 text-xs text-slate-500">{box.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
