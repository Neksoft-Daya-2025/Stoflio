<?php

namespace App\Support;

use App\Models\{Store, StoreConfiguration};

class InvoiceBranding
{
    public static function forStore(Store $store): ?array
    {
        // The original Vicky stationery applies only to this storefront.
        if ($store->slug !== 'vicky-fashion') return null;
        $settings = StoreConfiguration::getConfiguration($store->id);
        $profile = config('invoice-branding.vicky-fashion');
        foreach ($profile as $key => $value) {
            $profile[$key] = $settings['invoice_'.$key] ?? $value;
        }
        $profile['logo'] = null;
        // Embed only a local raster image. Never fetch a supplied URL while rendering a PDF.
        $url = (string) ($settings['logo'] ?? '');
        $path = parse_url($url, PHP_URL_PATH);
        $root = realpath(public_path('storage'));
        $file = $path ? realpath(public_path(ltrim(rawurldecode($path), '/'))) : false;
        if ($root && $file && str_starts_with($file, $root.DIRECTORY_SEPARATOR) && is_file($file) && filesize($file) <= 2_000_000) {
            $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($file);
            if (in_array($mime, ['image/png', 'image/jpeg', 'image/webp'], true)) {
                $profile['logo'] = 'data:'.$mime.';base64,'.base64_encode(file_get_contents($file));
            }
        }
        return $profile;
    }
}
