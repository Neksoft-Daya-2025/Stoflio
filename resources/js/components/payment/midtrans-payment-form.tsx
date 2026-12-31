import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CreditCard, AlertCircle } from 'lucide-react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import { formatSuperadminCurrency } from '@/utils/helpers';

interface MidtransPaymentFormProps {
  planId: number;
  planPrice: number;
  couponCode?: string;
  billingCycle: 'monthly' | 'yearly';
  midtransSecretKey: string;
  currency?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

declare global {
  interface Window {
    snap?: any;
  }
}

export function MidtransPaymentForm({
  planId,
  planPrice,
  couponCode,
  billingCycle,
  midtransSecretKey,
  currency = 'IDR',
  onSuccess,
  onCancel,
}: MidtransPaymentFormProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePayment = async () => {
    if (!midtransSecretKey) {
      setError(t('Midtrans not configured'));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(route('midtrans.create-payment'), {
          plan_id: planId,
          billing_cycle: billingCycle,
          coupon_code: couponCode,
        });

      if (response.data.success) {
        initializeMidtransSnap(response.data.snap_token, response.data.order_id, response.data.mode);
      } else {
        throw new Error(response.data.error || t('Payment creation failed'));
      }
    } catch (err) {
      console.error('Midtrans payment error:', err);
      setError(err instanceof Error ? err.message : t('Payment initialization failed'));
      setIsLoading(false);
    }
  };

  const initializeMidtransSnap = (snapToken: string, orderId: string, mode?: string) => {
    const snapScriptUrl = mode === 'live'
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';

    const existingScript = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existingScript && existingScript.getAttribute('data-mode') !== (mode || 'sandbox')) {
      existingScript.remove();
      delete window.snap;
    }

    if (!window.snap) {
      const script = document.createElement('script');
      script.id = 'midtrans-snap-script';
      script.src = snapScriptUrl;
      script.setAttribute('data-client-key', midtransSecretKey);
      script.setAttribute('data-mode', mode || 'sandbox');
      script.onload = () => {
        openSnapPayment(snapToken, orderId);
      };
      script.onerror = () => {
        setError(t('Failed to load Midtrans script'));
        setIsLoading(false);
      };
      document.head.appendChild(script);
    } else {
      openSnapPayment(snapToken, orderId);
    }
  };

  const openSnapPayment = (snapToken: string, orderId: string) => {
    // Hide parent modal temporarily and enable pointer events on body
    const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
    overlays.forEach(overlay => {
      (overlay as HTMLElement).style.display = 'none';
    });
    document.body.style.pointerEvents = 'auto';
    window.snap.pay(snapToken, {
      onSuccess: (result: any) => {
        const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
        overlays.forEach(overlay => {
          (overlay as HTMLElement).style.display = '';
        });
        document.body.style.pointerEvents = '';
        handlePaymentSuccess(result, orderId);
      },
      onPending: (result: any) => {
        const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
        overlays.forEach(overlay => {
          (overlay as HTMLElement).style.display = '';
        });
        document.body.style.pointerEvents = '';
        setIsLoading(false);
      },
      onError: (result: any) => {
        const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
        overlays.forEach(overlay => {
          (overlay as HTMLElement).style.display = '';
        });
        document.body.style.pointerEvents = '';
        setError(t('Payment failed'));
        setIsLoading(false);
      },
      onClose: () => {
        const overlays = document.querySelectorAll('[data-radix-dialog-overlay]');
        overlays.forEach(overlay => {
          (overlay as HTMLElement).style.display = '';
        });
        document.body.style.pointerEvents = '';
        setIsLoading(false);
      }
    });
  };

  const handlePaymentSuccess = (result: any, orderId: string) => {
    router.post(route('midtrans.payment'), {
      plan_id: planId,
      billing_cycle: billingCycle,
      coupon_code: couponCode,
      transaction_status: result.transaction_status,
      order_id: orderId,
    }, {
      onSuccess: () => {
        onSuccess();
      },
      onError: (errors) => {
        console.error('Payment processing error:', errors);
        setError(Object.values(errors).flat().join(', '));
        setIsLoading(false);
      },
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          {t('Midtrans Payment')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="bg-muted p-4 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-medium">{t('Total Amount')}</span>
            <span className="text-lg font-bold">{formatSuperadminCurrency(planPrice)}</span>
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            {t('Billing Cycle')}: {t(billingCycle)}
          </div>
          {couponCode && (
            <div className="text-sm text-green-600 mt-1">
              {t('Coupon Applied')}: {couponCode}
            </div>
          )}
        </div>

        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">{t('Supported Payment Methods')}</h4>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Credit/Debit Cards</li>
            <li>• Bank Transfer</li>
            <li>• E-Wallets (GoPay, OVO, DANA)</li>
            <li>• Convenience Stores</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
            className="flex-1"
          >
            {t('Cancel')}
          </Button>
          <Button
            onClick={handlePayment}
            disabled={isLoading || !midtransSecretKey}
            className="flex-1"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('Processing...')}
              </>
            ) : (
              <>
                <CreditCard className="mr-2 h-4 w-4" />
                {t('Pay with Midtrans')}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
