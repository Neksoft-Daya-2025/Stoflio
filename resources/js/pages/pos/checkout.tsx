import { saleTotals } from './saleTotals';
import { PageTemplate } from '@/components/page-template';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '@/utils/helpers';
import { router, usePage } from '@inertiajs/react';
import axios from 'axios';
import { ArrowLeft, Check, Pencil, Printer, Receipt } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function POSCheckout() {
    const { t } = useTranslation();
    const { settings } = usePage().props as any;
    const [isProcessing, setIsProcessing] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [requestId] = useState(() => { const key=localStorage.getItem('pos_request_id')||crypto.randomUUID(); localStorage.setItem('pos_request_id',key); return key; });
    const [isComplete, setIsComplete] = useState(false);
    const [transactionId, setTransactionId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Get cart data from localStorage
    const [order, setOrder] = useState<any>(null);

    useEffect(() => {
        const cartData = localStorage.getItem('pos_cart');
        const customerData = localStorage.getItem('pos_customer');

        if (cartData) {
            const cart = JSON.parse(cartData);

            let customer = null;
            if (customerData) {
                customer = JSON.parse(customerData);
            } else if (settings?.enable_guest_checkout !== false) {
                customer = { id: 'walk-in', name: 'Walk-in Customer' };
            }

            if (!customer) {
                // Redirect back to POS if no valid customer when guest checkout is disabled
                router.visit(route('pos.index'));
                return;
            }

            // Calculate totals
            const items = cart;
            const held = JSON.parse(localStorage.getItem('pos_hold') || 'null');
            const extras = JSON.parse(localStorage.getItem("pos_extras") || "{}");
            const {subtotal, discount, tax, total, invalid} = saleTotals(items, {...settings,tax_rate:extras.rate ?? settings.tax_rate},
              JSON.parse(localStorage.getItem('pos_sale_discount') || 'null'), held?.discount_amount);
            if (invalid) { router.visit(route('pos.index')); return; }

            setOrder({
                id: 'POS-' + new Date().getTime(),
                items,
                customer,
                extras, subtotal,
                discount,
                tax,
                total,
            });
            setIsLoading(false);
        } else {
            // Redirect back to POS if no cart data
            router.visit(route('pos.index'));
        }
    }, []);

    // Order data is now loaded from localStorage in useEffect

    const handlePayment = () => {
        if (!order) return;

        setIsProcessing(true);

        const paymentData = {
            items: order.items,
            customer_id: order.customer.id,
            payment_method: paymentMethod,
            request_id: requestId,
            hold_id: JSON.parse(localStorage.getItem('pos_hold')||'null')?.id,
            subtotal: Number(order.subtotal.toFixed(2)),
            extras: order.extras, discount: order.discount || 0,
            tax: Number(order.tax.toFixed(2)),
            total: Number(order.total.toFixed(2)),
            amount_received: Number(order.total.toFixed(2)),
            reference_number: 'POS-' + new Date().getTime(),
        };

        // Send payment data to the server
        axios
            .post(route('pos.process-transaction'), paymentData)
            .then((response) => {
                const data = response.data;
                if (data.success) {
                    setTransactionId(data.transaction_id);
                    setIsProcessing(false);
                    setIsComplete(true);

                    // Clear cart data
                    localStorage.removeItem('pos_cart');
                    localStorage.removeItem('pos_sale_discount'); localStorage.removeItem('pos_extras');
                    localStorage.removeItem('pos_customer');
                    localStorage.removeItem('pos_request_id');
                    localStorage.removeItem('pos_hold');
                } else {
                    setIsProcessing(false);
                    if (data.outOfStockItems && data.outOfStockItems.length > 0) {
                        const itemNames = data.outOfStockItems
                            .map((item: any) => `${item.name} (requested: ${item.requested}, available: ${item.available})`)
                            .join('\n');
                        alert(`Some items are out of stock:\n${itemNames}`);
                    } else {
                        alert(data.message || 'Payment failed. Please try again.');
                    }
                }
            })
            .catch((error) => {
                console.error('Error processing payment:', error);
                setIsProcessing(false);
                alert(error.response?.data?.message || error.message || 'Payment failed. Please try again.');
            });
    };

    return (
        <PageTemplate
            title={t('Checkout')}
            description={t('Process payment and complete point of sale orders.')}
            url="/pos/checkout"
            backUrl={route('pos.index')}
            actions={[]}
            breadcrumbs={[
                { title: t('Dashboard'), href: route('dashboard') },
                { title: t('POS System'), href: route('pos.index') },
                { title: t('Checkout') },
            ]}
        >
            <div className="flex flex-col gap-4 lg:flex-row lg:gap-6">
                {/* Left Side - Order Summary */}
                <div className="space-y-4 lg:w-2/3">
                    <Card>
                        <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <CardTitle>{t('Order Summary')}</CardTitle>
                              {!isComplete && <Button type="button" variant="outline" disabled={isProcessing}
                                className="rounded-lg border-primary/30 text-primary" onClick={() => router.visit(route('pos.index'))}>
                                <Pencil size={16}/>{t('Edit order')}
                              </Button>}
                            </div>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="flex h-40 items-center justify-center">
                                    <div className="border-primary h-8 w-8 animate-spin rounded-full border-4 border-t-transparent"></div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="overflow-x-auto rounded-lg border">
                                        <table className="w-full min-w-[480px]">
                                            <thead className="bg-muted">
                                                <tr>
                                                    <th className="p-3 text-left">{t('Product')}</th>
                                                    <th className="p-3 text-center">{t('Quantity')}</th>
                                                    <th className="p-3 text-right">{t('Price')}</th>
                                                    <th className="p-3 text-right">{t('Total')}</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {order?.items?.map((item) => (
                                                    <tr key={item.id} className="border-t">
                                                        <td className="p-3">{item.name}</td>
                                                        <td className="p-3 text-center">{item.quantity}</td>
                                                        <td className="p-3 text-right">{formatCurrency(item.price)}</td>
                                                        <td className="p-3 text-right">{formatCurrency(item.price * item.quantity)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <span className="text-muted-foreground">{t('Subtotal')}</span>
                                            <span>{formatCurrency(order?.subtotal || 0)}</span>
                                        </div>
                                        
                                        {order?.discount > 0 && (
                                            <div className="flex flex-wrap justify-between gap-2 text-green-600">
                                                <span className="text-muted-foreground">
                                                    {t('Discount')}
                                                </span>
                                                <span>-{formatCurrency(order?.discount || 0)}</span>
                                            </div>
                                        )}
                                        <div className="flex flex-wrap justify-between gap-2">
                                            <span className="text-muted-foreground">{order?.extras?.export ? t('Export (0% VAT)') : t('Tax ({{rate}}%)', { rate: order?.extras?.rate ?? settings?.tax_rate ?? 0 })}</span>
                                            <span>{formatCurrency(order?.tax || 0)}</span>
                                        </div>
                                        <Separator />
                                        <div className="flex flex-wrap justify-between gap-2 font-bold">
                                            <span>{t('Total')}</span>
                                            <span>{formatCurrency(order?.total || 0)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        <div className="mt-4 flex justify-between border-t pt-3 text-sm"><span>{t('Invoice date')}</span><strong>{order?.extras?.invoice_date?.split('-').reverse().join('-') || t('Today')}</strong></div>
                            <label className="mt-4 grid gap-2 text-sm font-medium">{t('Invoice description')}
                              <textarea rows={2} maxLength={500} disabled={isProcessing || isComplete}
                                className="resize-y rounded-lg border bg-background p-3 font-normal focus:ring-2 focus:ring-primary/30"
                                placeholder={t('Optional note printed on the invoice')} value={order?.extras?.note || ''}
                                onChange={e=>{
                                  const extras = {...order.extras,note:e.target.value};
                                  localStorage.setItem('pos_extras',JSON.stringify(extras));
                                  setOrder({...order,extras});
                                }}/>
                            </label>
                        </CardContent>
                    </Card>

                    {isComplete && (
                        <Card className="border-green-500">
                            <CardContent className="pt-6">
                                <div className="flex flex-col items-center justify-center space-y-2 text-center">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                                        <Check className="h-6 w-6 text-green-600" />
                                    </div>
                                    <h2 className="text-xl font-bold">{paymentMethod==='credit' ? t('Invoice saved — payment pending') : t('Payment recorded')}</h2>
                                    <p className="text-muted-foreground">
                                        {t('Order #{{id}} has been processed successfully', { id: order?.id || t('Unknown') })}
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Button variant="outline" className="min-w-[140px] flex-1" onClick={() => router.visit(route('pos.index'))}>
                                            <ArrowLeft className="mr-2 h-4 w-4" />
                                            {t('New Sale')}
                                        </Button>
                                        <Button
                                            onClick={() => transactionId && window.open(route('pos.receipt', transactionId!), '_blank')}
                                            className="min-w-[140px] flex-1"
                                            variant="outline"
                                        >
                                            <Printer className="mr-2 h-4 w-4" />
                                            {t('Print Receipt')}
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Right Side - Complete Order */}
                <label className="grid content-start gap-3 self-start rounded-xl border bg-card p-5 font-semibold shadow-sm">Payment method<select value={paymentMethod} disabled={isProcessing||isComplete} onChange={e=>setPaymentMethod(e.target.value)} className="h-11 w-full min-w-0 rounded-lg border bg-background px-3 text-sm font-normal"><option value="cash">Cash received</option><option value="card">Card payment received externally</option><option value="bank_transfer">Bank transfer received</option><option value="credit">Invoice on credit (unpaid)</option></select></label>
                <div className="lg:w-1/3">
                    {!isComplete && (
                        <Card>
                            <CardHeader>
                                <CardTitle>{t('Complete Order')}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Button className="w-full" onClick={handlePayment} disabled={isProcessing}>
                                    {isProcessing ? (
                                        <div className="flex items-center">
                                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-b-transparent"></div>
                                            {t('Processing...')}
                                        </div>
                                    ) : (
                                        <>
                                            <Receipt className="mr-2 h-4 w-4" />
                                            {t('Complete Order - {{amount}}', { amount: formatCurrency(order?.total || 0) })}
                                        </>
                                    )}
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </PageTemplate>
    );
}
