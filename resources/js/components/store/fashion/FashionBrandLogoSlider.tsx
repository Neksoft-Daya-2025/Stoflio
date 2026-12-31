import { getImageUrl } from '@/utils/image-helper';
import { usePage } from '@inertiajs/react';

interface FashionBrandLogoSliderProps {
    content?: {
        logos?: Array<{
            image: string;
        }>;
    };
}

export default function FashionBrandLogoSlider({ content }: FashionBrandLogoSliderProps) {
    const { props } = usePage();
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#9A3B52';
    const textDark = '#4A2A33';

    const logos = Array.isArray(content?.logos) ? content.logos : [
            { image: '/storage/media/37/brand-logo-fashion-1.png' },
            { image: '/storage/media/38/brand-logo-fashion-2.png' },
            { image: '/storage/media/39/brand-logo-fashion-3.png' },
            { image: '/storage/media/40/brand-logo-fashion-4.png' },
        ];

    return (
        <section className="border-t border-gray-100 bg-[#FCFAF8] py-20 lg:py-24">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                <div className="mb-16 text-center">
                    <div className="mb-4 h-1 w-16 rounded-full mx-auto" style={{ backgroundColor: primaryColor }}></div>
                    <h2 className="mb-6 text-4xl font-light tracking-tight md:text-5xl" style={{ color: textDark }}>
                        {content?.title || 'Featured Brands'}
                    </h2>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-12 opacity-60 transition-opacity duration-300 hover:opacity-80 lg:gap-24">
                    {logos.map((logo, index) => (
                        <div key={index} className="flex-shrink-0">
                            <img
                                src={getImageUrl(logo.image)}
                                alt={`Brand ${index + 1}`}
                                className="h-8 w-auto grayscale transition-all duration-500 hover:grayscale-0 md:h-12"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://placehold.co/120x40/cccccc/666666?text=Brand+${index + 1}`;
                                }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
