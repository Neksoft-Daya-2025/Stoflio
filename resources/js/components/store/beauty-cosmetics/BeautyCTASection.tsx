import React from 'react';
import * as LucideIcons from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface BeautyCTASectionProps {
  content?: any;
  ctaBoxes?: any;
}

const toPascalCase = (str: string) =>
  str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName: string) => {
  const key = toPascalCase(iconName);
  return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

export default function BeautyCTASection({ content, ctaBoxes }: BeautyCTASectionProps) {
  const { props } = usePage();
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';
  
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'user-check', title: 'Skin Analysis', subtitle: 'Free personalized consultation' },
    { icon: 'calendar', title: 'Beauty Calendar', subtitle: 'Track your skincare routine' },
    { icon: 'gift', title: 'Beauty Box', subtitle: 'Monthly curated surprises' },
    { icon: 'star', title: 'Rewards Program', subtitle: 'Earn points with every purchase' }
  ];

  return (
    <section className="py-24 bg-[#FFFAFA]" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {boxes.map((box: any, index: number) => {
            const IconComponent = getIcon(box.icon);
            return (
              <div 
                key={index}
                className="group bg-white rounded-2xl p-8 lg:p-10 text-center border border-stone-200 hover:border-[var(--primary-light)] transition-all duration-500 hover:shadow-xl"
              >
                <div className="w-14 h-14 bg-[var(--primary-light)] rounded-xl flex items-center justify-center mx-auto mb-8 group-hover:bg-[var(--primary)] group-hover:-translate-y-2 transition-all duration-500 shadow-sm">
                  <div className="text-[var(--primary)] group-hover:text-white transition-colors duration-500">
                    <IconComponent className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                </div>
                <h3 className="text-xl font-serif text-gray-900 mb-4 group-hover:text-[var(--primary)] transition-colors duration-300">
                  {box.title}
                </h3>
                <p className="text-gray-500 leading-relaxed text-sm">
                  {box.subtitle}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}