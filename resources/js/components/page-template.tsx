import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Button } from '@/components/ui/button';
import { ReactNode } from 'react';
import { FloatingChatGpt } from '@/components/FloatingChatGpt';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface PageAction {
  label: string;
  icon?: ReactNode;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  onClick?: () => void;
}

export interface PageTemplateProps {
  title: string;
  description?: string;
  url: string;
  actions?: PageAction[];
  children: ReactNode;
  noPadding?: boolean;
  breadcrumbs?: BreadcrumbItem[];
  backUrl?: string;
}

export function PageTemplate({ 
  title,
  description, 
  url, 
  actions, 
  children, 
  noPadding = false,
  breadcrumbs,
  backUrl
}: PageTemplateProps) {
  const { t } = useTranslation();
  // Default breadcrumbs if none provided
  const pageBreadcrumbs: BreadcrumbItem[] = breadcrumbs || [
    {
      title,
      href: url,
    },
  ];

  return (
    <AppLayout breadcrumbs={pageBreadcrumbs}>
      <Head title={title} />
      
      {/* <div className="flex h-full flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4"> */}
      <div className="flex flex-1 flex-col gap-4 pt-4 pb-[10px] px-[10px] lg:pb-[50px] lg:px-[50px] print:p-0 print:gap-2">
        {/* Header with action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            <h1 className="min-w-0 break-words text-lg font-semibold sm:text-xl">{title}</h1>
            {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {backUrl && (
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2 h-8 px-3"
                onClick={() => router.visit(backUrl)}
              >
                <ArrowLeft className="h-4 w-4 text-neutral-500" />
                <span>{t('Back')}</span>
              </Button>
            )}
            {actions && actions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {actions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.variant || 'outline'}
                    size="sm"
                    onClick={action.onClick}
                  >
                    {action.icon}
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Content */}
        <div className={noPadding ? "" : "rounded-xl border p-2.5 sm:p-6"}>
          {children}
        </div>
      </div>
      <FloatingChatGpt />
    </AppLayout>
  );
}