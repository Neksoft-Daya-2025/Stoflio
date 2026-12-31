import * as LucideIcons from 'lucide-react';

interface FashionCTASectionProps {
    content?: any;
    ctaBoxes?: any;
    bottomSection?: any;
}

const toPascalCase = (str: string) =>
    str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName: string) => {
    const key = toPascalCase(iconName);
    return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

export default function FashionCTASection({ content, ctaBoxes }: FashionCTASectionProps) {
    const boxes = ctaBoxes || content?.cta_boxes || [
        { icon: 'sparkles', title: 'Personal Styling', subtitle: 'Free styling consultation' },
        { icon: 'heart', title: 'Wishlist Alerts', subtitle: 'Get notified when items go on sale' },
        { icon: 'gift', title: 'Gift Cards', subtitle: 'Perfect for fashion lovers' },
        { icon: 'users', title: 'VIP Membership', subtitle: 'Exclusive access & rewards' },
    ];

    return (
        <section className="py-20 text-white lg:py-24 bg-[#9A3B52]">
            <div className="container mx-auto max-w-[1400px] px-4 lg:px-8">
                <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                    {boxes.map((box, index) => {
                        const IconComponent = getIcon(box.icon);
                        return (
                            <div key={index} className="group flex cursor-pointer flex-col items-center text-center">
                                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/10 transition-all duration-500 group-hover:scale-110 group-hover:bg-white/20 group-hover:shadow-[0_0_20px_rgba(255,255,255,0.15)]">
                                    <IconComponent className="h-8 w-8 text-white" strokeWidth={1.5} />
                                </div>
                                <h3 className="mb-3 text-xl font-medium text-white lg:text-2xl">{box.title}</h3>
                                <p className="max-w-[250px] text-sm leading-relaxed font-light text-white/80 lg:text-base">{box.subtitle}</p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
