<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Cookie;

class TranslationController extends BaseController
{
    public function getTranslations($locale)
    {
        $path = resource_path("lang/{$locale}.json");
        
        if (!File::exists($path)) {
            $path = resource_path("lang/en.json");
            $locale = 'en';
        }

        // Always determine direction based on locale
        $direction = in_array($locale, ['ar', 'he']) ? 'right' : 'left';
        $layoutDirection = in_array($locale, ['ar', 'he']) ? 'rtl' : 'ltr';

        // Always store language preference in cookie for persistence (matching HRM SaaS)
        Cookie::queue('app_language', $locale, 60 * 24 * 30); // 30 days
        Cookie::queue('layoutPosition', $direction, 60 * 24 * 30);
        Cookie::queue('app_direction', $layoutDirection, 60 * 24 * 30);

        // Cache translations for 24 hours
        // $translations = Cache::remember("translations.{$locale}", 60 * 60 * 24, function () use ($path) {
        //     return json_decode(File::get($path), true);
        // });

        $translations = json_decode(File::get($path), true);

        return response()->json($translations)
            // ->header('Cache-Control', 'public, max-age=86400') // 24 hours
            // ->header('ETag', md5(json_encode($translations)))
            ;
    }
} 