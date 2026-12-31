import React from 'react';
import { Heart, Leaf, ShieldCheck, Sparkles } from 'lucide-react';
import { usePage } from '@inertiajs/react';

interface FeatureBox {
  icon?: string;
  title?: string;
  description?: string;
}

interface BeautyStoreFeaturesProps {
  infoBoxes?: FeatureBox[];
}

const getIcon = (iconName?: string) => {
  switch (iconName?.toLowerCase()) {
    case 'sparkles':
      return <Sparkles className="h-6 w-6" strokeWidth={1.5} />;
    case 'heart':
      return <Heart className="h-6 w-6" strokeWidth={1.5} />;
    case 'shield':
    case 'shield-check':
      return <ShieldCheck className="h-6 w-6" strokeWidth={1.5} />;
    default:
      return <Leaf className="h-6 w-6" strokeWidth={1.5} />;
  }
};

export default function BeautyStoreFeatures({ infoBoxes = [] }: BeautyStoreFeaturesProps) {
  const { props } = usePage();
  const primaryColor = (props as any).storeContent?.theme_colors?.primary || '#EF7B8E';

  if (!infoBoxes || infoBoxes.length === 0) return null;

  return (
    <section className="bg-[#FFFAFA] py-16 lg:py-20" style={{ '--primary': primaryColor, '--primary-light': `${primaryColor}1a` } as React.CSSProperties}>
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {infoBoxes.slice(0, 3).map((box, index) => (
            <div
              key={`${box.title || 'beauty-feature'}-${index}`}
              className="group flex h-full items-start gap-5 rounded-2xl border border-[var(--primary-light)] bg-white p-6 transition-all duration-500 hover:border-[var(--primary)] hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,0.1)] lg:p-8"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)] transition-all duration-500 group-hover:bg-[var(--primary)] group-hover:text-white">
                {getIcon(box.icon)}
              </div>
              <div>
                <h3 className="font-serif text-2xl leading-tight text-gray-900 transition-colors duration-300 group-hover:text-[var(--primary)]">
                  {box.title}
                </h3>
                {box.description && (
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    {box.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
