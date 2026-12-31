import React from 'react';
import * as LucideIcons from 'lucide-react';

interface CTABox {
  icon: string;
  title: string;
  subtitle: string;
}

interface HomeAccessoriesCTASectionProps {
  content?: { cta_boxes?: CTABox[] };
  ctaBoxes?: CTABox[];
}

const toPascalCase = (str: string) =>
  str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName: string) => {
  const key = toPascalCase(iconName);
  return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

export default function HomeAccessoriesCTASection({ content, ctaBoxes }: HomeAccessoriesCTASectionProps) {
  const boxes = ctaBoxes || content?.cta_boxes || [
    { icon: 'truck', title: 'Free Shipping', subtitle: 'On all orders over $50' },
    { icon: 'refresh-cw', title: 'Easy Returns', subtitle: '30-day return policy' },
    { icon: 'shield-check', title: 'Secure Payment', subtitle: '100% secure checkout' },
    { icon: 'users', title: '24/7 Support', subtitle: 'Dedicated customer service' }
  ];

  if (!boxes || boxes.length === 0) return null;

  return (
    <section className="py-12 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {boxes.map((box, index) => {
            const IconComponent = getIcon(box.icon);
            return (
              <div key={index} className="bg-white border border-gray-100 p-8 flex flex-col items-center text-center hover:border-gray-900 transition-colors">
                <div className="text-gray-900 mb-6">
                  <IconComponent className="h-8 w-8" strokeWidth={1.5} />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-widest mb-2">{box.title}</h3>
                <p className="text-gray-500 text-sm">{box.subtitle}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}