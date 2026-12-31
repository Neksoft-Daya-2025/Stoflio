import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';

interface BrandLogo {
    image?: string;
    url?: string;
    name?: string;
}

interface ElectronicsBrandLogoSliderProps {
    content?: {
        logos?: BrandLogo[] | { value?: BrandLogo[] };
    };
}

const fallbackLogos: BrandLogo[] = [
    { image: '/storage/media/80/brand-logo-electronics-1.png' },
    { image: '/storage/media/81/brand-logo-electronics-3.png' },
    { image: '/storage/media/82/brand-logo-electronics-4.png' },
    { image: '/storage/media/83/brand-logo-electronics-5.png' },
    { image: '/storage/media/84/brand-logo-electronics-6.png' },
    { image: '/storage/media/85/brand-logo-electronics-7.png' },
    { image: '/storage/media/86/brand-logo-electronics-8.png' },
];

const getLogos = (content?: ElectronicsBrandLogoSliderProps['content']) => {
    if (Array.isArray(content?.logos)) return content.logos;
    return fallbackLogos;
};

export default function ElectronicsBrandLogoSlider({ content }: ElectronicsBrandLogoSliderProps) {
    const { props } = usePage();
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const logos = getLogos(content);

    if (!logos.length) return null;

    return (
        <section 
            className="bg-slate-50 py-16"
            style={{ '--primary': primaryColor } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="mb-10 max-w-3xl">
                    <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{content?.title || 'Trusted Tech Brands'}</h2>
                    <p className="mt-2 text-base leading-relaxed text-slate-600">
                        {content?.description || 'Explore electronics from reliable technology partners and device makers.'}
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8">
                    {logos.map((logo, index) => {
                        const brandName = logo.name || `Brand ${index + 1}`;
                        const logoCard = (
                            <div className="flex h-24 items-center justify-center rounded-lg border border-slate-200 bg-white p-5 transition-all duration-300 group-hover:border-[var(--primary)] group-hover:shadow-xl group-hover:shadow-slate-200/70 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70">
                                <img
                                    src={getImageUrl(logo.image)}
                                    alt={brandName}
                                    className="max-h-12 max-w-full object-contain opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                            `https://placehold.co/180x80/f8fafc/3b82f6?text=${encodeURIComponent(brandName)}`;
                                    }}
                                />
                            </div>
                        );

                        if (logo.url) {
                            return (
                                <a key={`${brandName}-${index}`} href={logo.url} className="group block" title={brandName}>
                                    {logoCard}
                                </a>
                            );
                        }

                        return (
                            <div key={`${brandName}-${index}`} className="group">
                                {logoCard}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
