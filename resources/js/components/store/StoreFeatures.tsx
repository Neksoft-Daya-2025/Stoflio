import React from 'react';
import * as LucideIcons from 'lucide-react';

interface InfoBox {
  icon?: string;
  title?: string;
  description?: string;
}

interface StoreFeaturesProps {
  infoBoxes?: InfoBox[];
}

const toPascalCase = (str: string) =>
  str.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('');

const getIcon = (iconName: string) => {
  const key = toPascalCase(iconName);
  return (LucideIcons as any)[key] || (LucideIcons as any)[key + 'Icon'] || LucideIcons.Info;
};

export default function StoreFeatures({ infoBoxes = [] }: StoreFeaturesProps) {
  if (!infoBoxes || infoBoxes.length === 0) return null;

  return (
    <div className="bg-white py-12 border-y border-gray-100">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {infoBoxes.map((box, index) => {
            const IconComponent = getIcon(box.icon || '');
            return (
              <div key={index} className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 text-gray-900 transition-transform hover:scale-110">
                  <IconComponent className="w-7 h-7" strokeWidth={1.5} />
                </div>
                <h4 className="font-bold text-sm text-gray-900 uppercase tracking-widest mb-1">{box.title}</h4>
                <p className="text-xs text-gray-500">{box.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
