import { Link } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
import { Card, CardContent } from '@/components/ui/card';

export default function Integrations() {
  return <PageTemplate title="Integrations" url="/integrations" description="Connect your store with external services." breadcrumbs={[{ title: 'Dashboard', href: route('dashboard') }, { title: 'Integrations' }]}>
    <div className="grid max-w-5xl gap-5 lg:grid-cols-2"><Card><CardContent className="space-y-3 pt-6">
      <h2 className="text-xl font-semibold">Orderchamp</h2>
      <p className="text-sm text-muted-foreground">Set up supplier access to sell on Orderchamp and retailer access to source dropshipping products.</p>
      <Link href={route('integrations.orderchamp')} className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Manage Orderchamp</Link>
    </CardContent></Card>
    <Card><CardContent className="space-y-3 pt-6">
      <h2 className="text-xl font-semibold">Ankorstore</h2>
      <p className="text-sm text-muted-foreground">Connect your brand account and verify production or sandbox access for future catalogue, stock and wholesale order integration.</p>
      <Link href={route('integrations.ankorstore')} className="inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">Manage Ankorstore</Link>
    </CardContent></Card></div>
  </PageTemplate>;
}
