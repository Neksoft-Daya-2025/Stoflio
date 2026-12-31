<?php

namespace App\Support;

use App\Models\Store;
use App\Models\StoreConfiguration;
use Carbon\Carbon;
use Illuminate\Http\Request;

class B2BStore
{
    public static function enabled(array $config): bool
    {
        return filter_var($config['b2b_enabled'] ?? false, FILTER_VALIDATE_BOOLEAN);
    }

    public static function phone(array $config): ?string
    {
        $phone = preg_replace('/\D/', '', (string) ($config['b2b_whatsapp_phone'] ?? ''));

        return preg_match('/^[1-9][0-9]{7,14}$/', $phone) ? $phone : null;
    }

    public static function resolve(Request $r, string $slug): Store
    {
        $store = $r->attributes->get('resolved_store') ?: Store::where('slug', $slug)->firstOrFail();
        abort_unless($store->slug === $slug && $store->is_active, 404);
        $c = StoreConfiguration::getConfiguration($store->id);
        abort_unless(self::enabled($c) && ($c['store_status'] ?? true) && ! ($c['maintenance_mode'] ?? false) && ! ($c['plan_disabled'] ?? false), 404);
        $owner = $store->user;
        abort_unless($owner && $owner->plan_is_active && $owner->is_enable_login && $owner->status === 'active' && (! $owner->plan_expire_date || Carbon::parse($owner->plan_expire_date)->endOfDay()->isFuture()), 404);

        return $store;
    }
}
