// components/PermissionBadges.tsx
import React from 'react';
import { useTranslation } from 'react-i18next';
import BadgeUI from '@/components/badge-ui';

interface Permission {
  id: number | string;
  name: string;
  label: string;
}

interface PermissionBadgesProps {
  permissions: Permission[];
  maxDisplay?: number;
}

export function PermissionBadges({ permissions = [], maxDisplay = 3 }: PermissionBadgesProps) {
  const { t } = useTranslation();
  if (!permissions || !Array.isArray(permissions) || permissions.length === 0) {
    return <span className="text-sm text-gray-500">-</span>;
  }

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {permissions.slice(0, maxDisplay).map((permission, index) => (
        <BadgeUI 
          key={index} 
          className="bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-blue-950/30 dark:text-blue-400 dark:ring-blue-500/20 text-xs font-medium"
        >
          {permission.label || permission.name}
        </BadgeUI>
      ))}
      {permissions.length > maxDisplay && (
        <BadgeUI className="bg-gray-50 text-gray-600 ring-gray-500/10 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 text-xs font-medium">
          +{permissions.length - maxDisplay} {t("more")}
        </BadgeUI>
      )}
    </div>
  );
}