import { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Save, ShoppingBag, Store, UserCheck, RefreshCw } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { SettingsSection } from '@/components/settings-section';
import { router, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function EmailNotificationSettings() {
  const { t } = useTranslation();
  const pageProps = usePage().props as any;
  
  // Get settings data from page props
  const settingsData = pageProps.systemSettings || pageProps.settings || pageProps.globalSettings || {};
  
  const emailTemplates = [
    { 
      key: 'Order Created', 
      label: 'Order Created',
      desc: 'Send email notification when customer places a new order',
      icon: <ShoppingBag className="h-4 w-4 text-primary" />
    },
    { 
      key: 'Order Created For Owner', 
      label: 'Order Created For Owner',
      desc: 'Send email notification to store owner on new order',
      icon: <Store className="h-4 w-4 text-primary" />
    },
    { 
      key: 'Owner And Store Created', 
      label: 'Owner And Store Created',
      desc: 'Send welcome notification when a store account is created',
      icon: <UserCheck className="h-4 w-4 text-primary" />
    },
    { 
      key: 'Status Change', 
      label: 'Status Change',
      desc: 'Send email notification whenever order status is updated',
      icon: <RefreshCw className="h-4 w-4 text-primary" />
    },
  ];
  
  const [notifications, setNotifications] = useState(() => {
    const initial: Record<string, boolean> = {};
    emailTemplates.forEach(template => {
      initial[template.key] = settingsData[template.key] === 'on';
    });
    return initial;
  });
  
  // Update state when settings change
  useEffect(() => {
    if (Object.keys(settingsData).length > 0) {
      const updatedNotifications: Record<string, boolean> = {};
      emailTemplates.forEach(template => {
        updatedNotifications[template.key] = settingsData[template.key] === 'on';
      });
      setNotifications(updatedNotifications);
    }
  }, [settingsData]);

  const handleToggle = (key: string, value: boolean) => {
    setNotifications(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const mailNoti = Object.entries(notifications).reduce((acc, [key, value]) => {
      acc[key] = value ? 'on' : 'off';
      return acc;
    }, {} as Record<string, string>);

    router.post(route('email.notification.setting.store'), {
      mail_noti: mailNoti
    }, {
      preserveScroll: true
    });
  };

  return (
    <SettingsSection
      title={t('Email Notification Settings')}
      description={t('Configure email notification preferences for your store')}
      action={
        <Button type="submit" form="email-notification-form" size="sm">
          <Save className="h-4 w-4 mr-2" />
          {t('Save Changes')}
        </Button>
      }
    >
      <form id="email-notification-form" onSubmit={handleSubmit}>
        <Card>
          <CardContent className="p-4 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {emailTemplates.map((template) => (
                <div 
                  key={template.key} 
                  className="flex items-center justify-between p-4 rounded-lg border border-border/80 bg-background hover:bg-muted/30 transition-colors shadow-xs"
                >
                  <div className="flex items-center gap-3 min-w-0 pr-3">
                    <div className="h-9 w-9 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      {template.icon}
                    </div>
                    <div className="min-w-0">
                      <Label htmlFor={template.key} className="font-medium text-sm text-foreground cursor-pointer block truncate">
                        {t(template.label)}
                      </Label>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                        {t(template.desc)}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id={template.key}
                    checked={notifications[template.key] || false}
                    onCheckedChange={(checked) => handleToggle(template.key, checked)}
                    className="shrink-0"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </form>
    </SettingsSection>
  );
}