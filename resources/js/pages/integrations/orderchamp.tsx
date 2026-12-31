import { usePage } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
import OrderchampSettings from './components/orderchamp-settings';

export default function OrderchampIntegration() {
  const { auth } = usePage<{ auth: { user: { type: string; current_store?: number } | null } }>().props;
  return <PageTemplate title="Orderchamp" url="/integrations/orderchamp" description="Manage your Orderchamp connections." breadcrumbs={[{ title: 'Dashboard', href: route('dashboard') }, { title: 'Integrations', href: route('integrations.index') }, { title: 'Orderchamp' }]}>
    <OrderchampSettings key={auth.user?.current_store ?? 'platform'} platformAdmin={auth.user?.type === 'superadmin'} />
  </PageTemplate>;
}
