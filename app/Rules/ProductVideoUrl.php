<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class ProductVideoUrl implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (is_string($value) && preg_match('~^https?:\/\/(?:(?:www\.|m\.)?youtube\.com\/(?:watch\?(?:[^#&]*&)*v=|shorts\/|embed\/|live\/)|(?:www\.)?youtu\.be\/|(?:www\.)?youtube-nocookie\.com\/embed\/)([\w-]{11})\/?(?:[?&#][^\s]*)?$~iD', trim($value))) {
            return;
        }
        $url = is_string($value) ? parse_url($value) : false;
        $scheme = $url['scheme'] ?? null;
        $local = is_string($value) && str_starts_with($value, '/storage/') && !str_contains($value, '..');
        $remote = in_array($scheme, ['http', 'https'], true) && !empty($url['host']);
        if (!$url || (!$local && !$remote) || !preg_match('/\.(mp4|webm)$/i', $url['path'] ?? '')) {
            $fail('Paste a valid YouTube video or Shorts link, or select an MP4 or WebM video.');
        }
    }
}
