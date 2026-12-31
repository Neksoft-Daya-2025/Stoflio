import { ArrowRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface CTABox {
    icon?: string;
    title?: string;
    subtitle?: string;
    description?: string;
}

interface CTAContent {
    title?: string;
    description?: string;
    button_text?: string;
    button_link?: string;
    cta_boxes?: CTABox[];
}

interface ElectronicsCTASectionProps {
    content?: CTAContent;
    ctaBoxes?: CTABox[];
    bottomSection?: unknown;
}

const fallbackBoxes: CTABox[] = [
    { icon: 'smartphone', title: 'Mobile Accessories', subtitle: 'Cases, chargers & more' },
    { icon: 'headphones', title: 'Audio Gear', subtitle: 'Premium sound experience' },
    { icon: 'monitor', title: 'Gaming Setup', subtitle: 'Level up your gaming' },
    { icon: 'wifi', title: 'Smart Home', subtitle: 'Connected living solutions' },
];

const toPascalCase = (str: string) =>
    str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName?: string) => {
    if (!iconName) return LucideIcons.Info;
    const key = toPascalCase(iconName);
    return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

const getBoxes = (content?: CTAContent, ctaBoxes?: CTABox[]) => {
    if (Array.isArray(ctaBoxes)) return ctaBoxes;
    if (Array.isArray(content?.cta_boxes)) return content.cta_boxes;
    return fallbackBoxes;
};

export default function ElectronicsCTASection({ content, ctaBoxes }: ElectronicsCTASectionProps) {
    const { props } = usePage();
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';

    const boxes = getBoxes(content, ctaBoxes);
    const ctaTitle = content?.title || 'Need Help Choosing?';
    const ctaDescription = content?.description || 'Our tech experts are here to help you find the perfect electronics and gadgets for your needs';
    const ctaButtonText = content?.button_text;
    const ctaButtonLink = content?.button_link || '#';

    return (
        <section 
            className="bg-white py-16"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': `${primaryColor}1a`
            } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8 lg:flex lg:items-center lg:justify-between lg:gap-10">
                    <div className="max-w-3xl">
                        <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">{ctaTitle}</h2>
                        <p className="mt-3 text-base leading-relaxed text-slate-600">{ctaDescription}</p>
                    </div>

                    {ctaButtonText && (
                        <a
                            href={ctaButtonLink}
                            className="mt-6 inline-flex items-center justify-center rounded bg-[var(--primary)] px-7 py-3.5 text-sm font-semibold whitespace-nowrap text-white shadow-lg transition-all hover:opacity-90 lg:mt-0"
                        >
                            {ctaButtonText}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                    )}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {boxes.map((box, index) => {
                        const Icon = getIcon(box.icon);

                        return (
                            <div
                                key={`${box.title || 'cta-box'}-${index}`}
                                className="group flex min-h-[170px] flex-col rounded-lg border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                            >
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)] transition-colors group-hover:bg-[var(--primary)] group-hover:text-white">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[var(--primary)]">{box.title}</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-500">{box.subtitle || box.description}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
