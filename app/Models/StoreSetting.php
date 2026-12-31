<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreSetting extends Model
{
    protected $fillable = ['store_id', 'theme', 'content'];
    protected $casts = ['content' => 'array'];

    public function store()
    {
        return $this->belongsTo(Store::class);
    }

    public static function getSettings($storeId, $theme = 'default')
    {
        $themeDefaults = self::getThemeDefaults($theme);
        
        $settings = self::where('store_id', $storeId)
                       ->where('theme', $theme)
                       ->first();
        
        if (!$settings) {
            return $themeDefaults;
        }
        
        $mergedSettings = self::mergeSettings($themeDefaults, $settings->content);
        
        return $mergedSettings;
    }
    
    private static function mergeSettings($defaults, $saved)
    {
        if (!is_array($defaults) || !is_array($saved)) {
            return $saved ?? $defaults;
        }

        // If it's a sequential (indexed) array — always use saved value as-is
        // This handles info_boxes, logos, cta_boxes etc.
        if (array_is_list($saved)) {
            return $saved;
        }

        $result = $defaults;
        foreach ($saved as $key => $value) {
            if (isset($defaults[$key]) && is_array($defaults[$key]) && is_array($value)) {
                $result[$key] = self::mergeSettings($defaults[$key], $value);
            } else {
                $result[$key] = $value;
            }
        }
        return $result;
    }
    
    public static function updateSettings($storeId, $theme, $content)
    {
        return self::updateOrCreate(
            ['store_id' => $storeId, 'theme' => $theme],
            ['content' => $content]
        );
    }
    
    private static function getThemeDefaults($theme)
    {
        $filePath = resource_path("js/themes/{$theme}.json");
        
        if (!file_exists($filePath)) {
            $filePath = resource_path("js/themes/default.json");
        }
        
        $themeData = json_decode(file_get_contents($filePath), true);
        
        // Extract values from new structure
        return self::extractValues($themeData);
    }
    
    private static function extractValues($data)
    {
        if (is_array($data)) {
            $result = [];
            foreach ($data as $key => $value) {
                if (is_array($value) && isset($value['value'])) {
                    $result[$key] = self::extractValues($value['value']);
                } else {
                    $result[$key] = self::extractValues($value);
                }
            }
            return $result;
        }
        
        return $data;
    }
    
    private static function getDefaultContent()
    {
        // Fallback method - now uses JSON files instead
        return self::getThemeDefaults('default');
    }
}