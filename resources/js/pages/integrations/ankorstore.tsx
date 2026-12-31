import { usePage } from '@inertiajs/react';
import { PageTemplate } from '@/components/page-template';
import AnkorstoreSettings from './components/ankorstore-settings';

export default function AnkorstoreIntegration() {
    const { auth } = usePage<{ auth: { user: { type: string; current_store?: number } | null } }>().props;
    return <PageTemplate title="Ankorstore" url="/integrations/ankorstore" description="Manage your Ankorstore connection."
        breadcrumbs={[{ title: 'Dashboard', href: route('dashboard') }, { title: 'Integrations', href: route('integrations.index') }, { title: 'Ankorstore' }]}>
        <AnkorstoreSettings key={auth.user?.current_store ?? 'platform'} platformAdmin={auth.user?.type === 'superadmin'} />
    </PageTemplate>;
}
