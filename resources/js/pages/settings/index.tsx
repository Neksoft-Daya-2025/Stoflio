import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { type NavItem } from '@/types';
import { useEffect, useRef, useState } from 'react';
import { Settings as SettingsIcon, Building, DollarSign, Users, RefreshCw, Palette, BookOpen, Award, FileText, Mail, Bell, Link2, CreditCard, Calendar, HardDrive, Shield, Bot, Cookie, Search, Webhook, Wallet, MessageSquare, Phone } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import SystemSettings from './components/system-settings';
import { usePage } from '@inertiajs/react';
import { toast } from '@/components/custom-toast';

import CurrencySettings from './components/currency-settings';

import BrandSettings from './components/brand-settings';
import EmailSettings from './components/email-settings';
import PaymentSettings from './components/payment-settings';
import StorageSettings from './components/storage-settings';
import RecaptchaSettings from './components/recaptcha-settings';
import ChatGptSettings from './components/chatgpt-settings';
import CookieSettings from './components/cookie-settings';
import SeoSettings from './components/seo-settings';
import CacheSettings from './components/cache-settings';
import EmailNotificationSettings from './components/email-notification-settings';
import WebhookSettings from './components/webhook-settings';
import TwilioSettings from './components/twilio-settings';



import { useTranslation } from 'react-i18next';
import { hasPermission } from '@/utils/permissions';
import { useLayout } from '@/contexts/LayoutContext';

export default function Settings() {
  const { t } = useTranslation();
  const { systemSettings = {}, cacheSize = '0.00', timezones = {}, dateFormats = {}, timeFormats = {}, paymentSettings = {}, whatsappVariables = {}, telegramVariables = {}, webhooks = [], availableModules = {}, notificationTemplates = [], auth = {}, flash } = usePage().props as any;
  const [activeSection, setActiveSection] = useState('system-settings');
  const { position } = useLayout();
  
  // Flash messages are handled globally by the flash-messages.ts system
  // Removed manual handling to prevent duplicate messages
  
  // Define all possible sidebar navigation items
  const allSidebarNavItems: (NavItem & { permission?: string })[] = [
    {
      title: t('System Settings'),
      href: '#system-settings',
      icon: <SettingsIcon className="h-4 w-4 mr-2" />,
      permission: 'manage-system-settings'
    },
    {
      title: t('Brand Settings'),
      href: '#brand-settings',
      icon: <Palette className="h-4 w-4 mr-2" />,
      permission: 'manage-brand-settings'
    },
    {
      title: t('Currency Settings'),
      href: '#currency-settings',
      icon: <DollarSign className="h-4 w-4 mr-2" />,
      permission: 'manage-currency-settings'
    },
    {
      title: t('Email Settings'),
      href: '#email-settings',
      icon: <Mail className="h-4 w-4 mr-2" />,
      permission: 'manage-email-settings'
    },
    {
      title: t('Email Notification Settings'),
      href: '#email-notification-settings',
      icon: <Bell className="h-4 w-4 mr-2" />,
      permission: 'manage-email-notification-settings'
    },
    {
      title: t('Payment Settings'),
      href: '#payment-settings',
      icon: <CreditCard className="h-4 w-4 mr-2" />,
      permission: 'manage-payment-settings'
    },
    {
      title: t('Storage Settings'),
      href: '#storage-settings',
      icon: <HardDrive className="h-4 w-4 mr-2" />,
      permission: 'manage-storage-settings'
    },
    {
      title: t('ReCaptcha Settings'),
      href: '#recaptcha-settings',
      icon: <Shield className="h-4 w-4 mr-2" />,
      permission: 'manage-recaptcha-settings'
    },
    {
      title: t('Chat GPT Settings'),
      href: '#chatgpt-settings',
      icon: <Bot className="h-4 w-4 mr-2" />,
      permission: 'manage-chatgpt-settings'
    },
    {
      title: t('Cookie Settings'),
      href: '#cookie-settings',
      icon: <Cookie className="h-4 w-4 mr-2" />,
      permission: 'manage-cookie-settings'
    },
    {
      title: t('SEO Settings'),
      href: '#seo-settings',
      icon: <Search className="h-4 w-4 mr-2" />,
      permission: 'manage-seo-settings'
    },
    {
      title: t('Cache Settings'),
      href: '#cache-settings',
      icon: <HardDrive className="h-4 w-4 mr-2" />,
      permission: 'manage-cache-settings'
    },

    {
      title: t('Webhook Settings'),
      href: '#webhook-settings',
      icon: <Webhook className="h-4 w-4 mr-2" />,
      permission: 'manage-webhook-settings'
    },
    {
      title: t('Twilio Settings'),
      href: '#twilio-settings',
      icon: <Phone className="h-4 w-4 mr-2" />,
      permission: 'manage-twilio-settings'
    },


  ];
  
  // Filter sidebar items based on user permissions
  const sidebarNavItems = allSidebarNavItems.filter(item => {
    // Exclude webhook settings for SuperAdmin
    if (item.permission === 'manage-webhook-settings' && auth.user?.type === 'superadmin') {
      return false;
    }
    
    // If no permission is required or user has the permission
    if (!item.permission || (auth.permissions && auth.permissions.includes(item.permission))) {
      return true;
    }
    // For company users, only show specific settings
    if (auth.user && auth.user.type === 'company') {
      // Only allow system settings, email settings, brand settings, currency settings, payment settings, webhook settings, twilio settings, and settings
      return ['manage-system-settings', 'manage-email-settings', 'manage-brand-settings', 'manage-currency-settings', 'manage-payment-settings', 'manage-webhook-settings', 'manage-email-notification-settings', 'manage-twilio-settings'].includes(item.permission);
    }
    return false;
  });
  
  // Refs for each section
  const systemSettingsRef = useRef<HTMLDivElement>(null);
  const brandSettingsRef = useRef<HTMLDivElement>(null);

  const currencySettingsRef = useRef<HTMLDivElement>(null);
  const emailSettingsRef = useRef<HTMLDivElement>(null);
  const paymentSettingsRef = useRef<HTMLDivElement>(null);
  const storageSettingsRef = useRef<HTMLDivElement>(null);
  const recaptchaSettingsRef = useRef<HTMLDivElement>(null);
  const chatgptSettingsRef = useRef<HTMLDivElement>(null);
  const cookieSettingsRef = useRef<HTMLDivElement>(null);
  const seoSettingsRef = useRef<HTMLDivElement>(null);
  const cacheSettingsRef = useRef<HTMLDivElement>(null);
  const emailNotificationSettingsRef = useRef<HTMLDivElement>(null);
  const webhookSettingsRef = useRef<HTMLDivElement>(null);
  const twilioSettingsRef = useRef<HTMLDivElement>(null);



  
  // Smart scroll functionality
  useEffect(() => {
    const handleScroll = () => {
      const offset = typeof window !== 'undefined' && window.innerWidth < 1024 ? 260 : 100;
      const scrollPosition = window.scrollY + offset;
      
      const sections = [
        { id: 'system-settings', ref: systemSettingsRef },
        { id: 'brand-settings', ref: brandSettingsRef },
        { id: 'currency-settings', ref: currencySettingsRef },
        { id: 'email-settings', ref: emailSettingsRef },
        { id: 'email-notification-settings', ref: emailNotificationSettingsRef },
        { id: 'payment-settings', ref: paymentSettingsRef },
        { id: 'storage-settings', ref: storageSettingsRef },
        { id: 'recaptcha-settings', ref: recaptchaSettingsRef },
        { id: 'chatgpt-settings', ref: chatgptSettingsRef },
        { id: 'cookie-settings', ref: cookieSettingsRef },
        { id: 'seo-settings', ref: seoSettingsRef },
        { id: 'cache-settings', ref: cacheSettingsRef },
        { id: 'webhook-settings', ref: webhookSettingsRef },
        { id: 'twilio-settings', ref: twilioSettingsRef },
      ];

      // Only evaluate sections that are currently rendered in the DOM
      const renderedSections = sections.filter((s) => s.ref.current !== null);
      const active = [...renderedSections].reverse().find((s) => {
        const top = s.ref.current?.offsetTop || 0;
        return scrollPosition >= top && top > 0;
      });

      if (active) {
        setActiveSection(active.id);
      } else if (renderedSections.length > 0) {
        setActiveSection(renderedSections[0].id);
      }
    };
    
    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    
    // Initial check for hash in URL
    const hash = window.location.hash.replace('#', '');
    if (hash) {
      const element = document.getElementById(hash);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        setActiveSection(hash);
      }
    }
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Handle navigation click
  const handleNavClick = (href: string) => {
    const id = href.replace('#', '');
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  return (
    <PageTemplate 
      title={t('Settings')} 
      url="/settings"
      description={t('Manage system settings.')}
      breadcrumbs={[
        { title: t('Dashboard'), href: route('dashboard') },
        { title: t('Settings') }
      ]}
    >
      <style>{`
        main { max-width: 100vw; overflow-x: clip !important; }
        body { overflow-x: clip !important; }
        @media (max-width: 1023px) {
          section[id] {
            scroll-margin-top: 260px;
          }
        }
        @media (min-width: 1024px) {
          section[id] {
            scroll-margin-top: 90px;
          }
        }
      `}</style>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6" dir={position === 'right' ? 'rtl' : 'ltr'}>
        {/* Sidebar Navigation */}
        <div className="sticky top-2 z-20 lg:static lg:z-auto lg:col-span-1">
          <div className="lg:sticky lg:top-20">
            <ScrollArea className="h-48 sm:h-56 lg:h-auto lg:max-h-[calc(100vh-6rem)]" dir={position === 'right' ? 'rtl' : 'ltr'}>
              <Card className="flex flex-col gap-2 p-3 bg-white dark:bg-gray-900 shadow-md lg:shadow-sm">
                {sidebarNavItems.map((item) => (
                  <Button
                    key={item.href}
                    variant="ghost"
                    className={cn('w-full justify-start text-sm h-auto py-2 px-3', {
                      'bg-muted font-medium': activeSection === item.href.replace('#', ''),
                    })}
                    onClick={() => {
                      handleNavClick(item.href);
                    }}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="whitespace-normal text-left leading-tight">{item.title}</span>
                  </Button>
                ))}
              </Card>
            </ScrollArea>
          </div>
        </div>

        {/* Main Content */}
        <div className="col-span-1 lg:col-span-4 min-w-0">
          {/* System Settings Section */}
          {(auth.permissions?.includes('manage-system-settings') || auth.user?.type === 'superadmin') && (
            <section id="system-settings" ref={systemSettingsRef} className="mb-8">
              <SystemSettings 
                settings={systemSettings} 
                timezones={timezones}
                dateFormats={dateFormats}
                timeFormats={timeFormats}
              />
            </section>
          )}

          {/* Brand Settings Section */}
          {(auth.permissions?.includes('manage-brand-settings') || auth.user?.type === 'superadmin') && (
            <section id="brand-settings" ref={brandSettingsRef} className="mb-8">
              <BrandSettings />
            </section>
          )}



          {/* Currency Settings Section */}
          {(auth.permissions?.includes('manage-currency-settings') || auth.user?.type === 'superadmin' || auth.user?.type === 'company') && (
            <section id="currency-settings" ref={currencySettingsRef} className="mb-8">
              <CurrencySettings />
            </section>
          )}

          {/* Email Settings Section */}
          {(auth.permissions?.includes('manage-email-settings') || auth.user?.type === 'superadmin') && (
            <section id="email-settings" ref={emailSettingsRef} className="mb-8">
              <EmailSettings />
            </section>
          )}

          {/* Email Notification Settings Section */}
          {auth.user?.type === 'company' && (
            <section id="email-notification-settings" ref={emailNotificationSettingsRef} className="mb-8">
              <EmailNotificationSettings />
            </section>
          )}

          {/* Payment Settings Section */}
          {(auth.permissions?.includes('manage-payment-settings') || auth.user?.type === 'superadmin' || auth.user?.type === 'company') && (
            <section id="payment-settings" ref={paymentSettingsRef} className="mb-8">
              <PaymentSettings settings={paymentSettings} whatsappVariables={whatsappVariables} telegramVariables={telegramVariables} />
            </section>
          )}

          {/* Storage Settings Section */}
          {auth.user?.type === 'superadmin' && (
            <section id="storage-settings" ref={storageSettingsRef} className="mb-8">
              <StorageSettings settings={systemSettings} />
            </section>
          )}

          {/* ReCaptcha Settings Section */}
          {(auth.permissions?.includes('manage-recaptcha-settings') || auth.user?.type === 'superadmin') && (
            <section id="recaptcha-settings" ref={recaptchaSettingsRef} className="mb-8">
              <RecaptchaSettings settings={systemSettings} />
            </section>
          )}

          {/* Chat GPT Settings Section */}
          {(auth.permissions?.includes('manage-chatgpt-settings') || auth.user?.type === 'superadmin') && (
            <section id="chatgpt-settings" ref={chatgptSettingsRef} className="mb-8">
              <ChatGptSettings settings={systemSettings} />
            </section>
          )}

          {/* Cookie Settings Section */}
          {(auth.permissions?.includes('manage-cookie-settings') || auth.user?.type === 'superadmin') && (
            <section id="cookie-settings" ref={cookieSettingsRef} className="mb-8">
              <CookieSettings settings={systemSettings} />
            </section>
          )}

          {/* SEO Settings Section */}
          {(auth.permissions?.includes('manage-seo-settings') || auth.user?.type === 'superadmin') && (
            <section id="seo-settings" ref={seoSettingsRef} className="mb-8">
              <SeoSettings settings={systemSettings} />
            </section>
          )}

          {/* Cache Settings Section */}
          {(auth.permissions?.includes('manage-cache-settings') || auth.user?.type === 'superadmin') && (
            <section id="cache-settings" ref={cacheSettingsRef} className="mb-8">
              <CacheSettings cacheSize={cacheSize} />
            </section>
          )}



          {/* Webhook Settings Section */}
          {(auth.permissions?.includes('manage-webhook-settings') && auth.user?.type === 'company') && (
            <section id="webhook-settings" ref={webhookSettingsRef} className="mb-8">
              <WebhookSettings webhooks={webhooks} availableModules={availableModules} />
            </section>
          )}

          {/* Twilio Settings Section */}
          {auth.user?.type === 'company' && (
            <section id="twilio-settings" ref={twilioSettingsRef} className="mb-8">
              <TwilioSettings systemSettings={systemSettings} templates={notificationTemplates || []} />
            </section>
          )}





        </div>
      </div>
    </PageTemplate>
  );
}
