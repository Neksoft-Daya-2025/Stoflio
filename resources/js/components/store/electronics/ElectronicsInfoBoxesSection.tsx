import * as LucideIcons from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface InfoBox {
    icon?: string;
    title?: string;
    description?: string;
    subtitle?: string;
}

interface ElectronicsInfoBoxesSectionProps {
    content?: InfoBox[];
}

const fallbackBoxes: InfoBox[] = [
    { icon: 'shield-check', title: '2-Year Warranty Coverage', description: 'Extended protection on all electronics' },
    { icon: 'headphones', title: '24/7 Tech Support', description: 'Expert help when you need it' },
    { icon: 'truck', title: 'Free Fast Shipping', description: 'Quick delivery on all orders' },
    { icon: 'star', title: 'Latest Technology', description: 'Cutting-edge innovation' },
];

const toPascalCase = (str: string) =>
    str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName?: string) => {
    if (!iconName) return LucideIcons.Info;
    const key = toPascalCase(iconName);
    return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

const getBoxes = (content?: InfoBox[]) => {
    if (Array.isArray(content)) return content;
    return fallbackBoxes;
};

export default function ElectronicsInfoBoxesSection({ content }: ElectronicsInfoBoxesSectionProps) {
    const { props } = usePage();
    const storeContent = (props as any).storeContent;
    const primaryColor = storeContent?.theme_colors?.primary || '#3A86FF';
    const boxes = getBoxes(content);

    return (
        <section 
            className="bg-slate-50 py-16"
            style={{ 
                '--primary': primaryColor,
                '--primary-light': `${primaryColor}1a`
            } as React.CSSProperties}
        >
            <div className="container mx-auto px-4 lg:px-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {boxes.map((box, index) => {
                        const Icon = getIcon(box.icon);

                        return (
                            <div
                                key={`${box.title || 'info'}-${index}`}
                                className="group flex min-h-[190px] flex-col rounded-lg border border-slate-200 bg-white p-6 transition-all duration-300 hover:border-[var(--primary)] hover:shadow-xl hover:shadow-slate-200/70"
                            >
                                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded bg-[var(--primary-light)] text-[var(--primary)] transition-colors group-hover:bg-[var(--primary)] group-hover:text-white">
                                    <Icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-base font-bold text-slate-900 transition-colors group-hover:text-[var(--primary)]">{box.title}</h3>
                                <p className="mt-2 text-sm leading-6 text-slate-500">{box.description || box.subtitle}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
